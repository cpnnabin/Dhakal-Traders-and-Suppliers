/**
 * Web Crypto security helpers for Cloudflare Workers (no hardcoded secrets).
 * - Salted PBKDF2-SHA256 (100,000 iterations) password hashing
 * - HS256 JWT with explicit `type: 'access' | 'refresh'` and expiry
 */

const encoder = new TextEncoder();
const decoder = new TextDecoder();

export function toHex(bytes) {
  return Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
}

export function fromHex(hex) {
  const arr = new Uint8Array(hex.length / 2);
  for (let i = 0; i < arr.length; i += 1) {
    arr[i] = parseInt(hex.slice(i * 2, i * 2 + 2), 16);
  }
  return arr;
}

export function b64UrlEncode(input) {
  const data = typeof input === 'string'
    ? encoder.encode(input)
    : input instanceof Uint8Array
      ? input
      : encoder.encode(JSON.stringify(input));
  let binary = '';
  for (let i = 0; i < data.length; i += 1) binary += String.fromCharCode(data[i]);
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

export function b64UrlDecode(str) {
  const padded = str.replace(/-/g, '+').replace(/_/g, '/').padEnd(Math.ceil(str.length / 4) * 4, '=');
  const bin = atob(padded);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i += 1) bytes[i] = bin.charCodeAt(i);
  return bytes;
}

function timingSafeEqual(a, b) {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i += 1) diff |= a[i] ^ b[i];
  return diff === 0;
}

export async function hashPassword(password) {
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const key = await crypto.subtle.importKey('raw', encoder.encode(String(password)), 'PBKDF2', false, ['deriveBits']);
  const bits = await crypto.subtle.deriveBits(
    { name: 'PBKDF2', salt, iterations: 100000, hash: 'SHA-256' },
    key,
    256,
  );
  return `pbkdf2$${toHex(salt)}$${toHex(new Uint8Array(bits))}`;
}

export async function verifyPassword(password, stored) {
  const raw = String(stored || '');
  if (!raw.startsWith('pbkdf2$')) return false;
  const [, saltHex, hashHex] = raw.split('$');
  if (!saltHex || !hashHex) return false;
  const key = await crypto.subtle.importKey('raw', encoder.encode(String(password)), 'PBKDF2', false, ['deriveBits']);
  const bits = await crypto.subtle.deriveBits(
    { name: 'PBKDF2', salt: fromHex(saltHex), iterations: 100000, hash: 'SHA-256' },
    key,
    256,
  );
  return timingSafeEqual(new Uint8Array(bits), fromHex(hashHex));
}

export function requireJwtSecret(env) {
  const secret = env?.JWT_SECRET;
  if (!secret || String(secret).length < 16) {
    throw new Error('Server misconfigured: set JWT_SECRET via `wrangler secret put JWT_SECRET`.');
  }
  return String(secret);
}

export async function signJwt(payload, secret, ttlSeconds = 3600 * 24) {
  const now = Math.floor(Date.now() / 1000);
  const fullPayload = { ...payload, iat: now, exp: now + ttlSeconds };
  const header = b64UrlEncode({ alg: 'HS256', typ: 'JWT' });
  const body = b64UrlEncode(fullPayload);
  const signingInput = `${header}.${body}`;
  const key = await crypto.subtle.importKey(
    'raw',
    encoder.encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign'],
  );
  const sig = await crypto.subtle.sign('HMAC', key, encoder.encode(signingInput));
  return `${signingInput}.${b64UrlEncode(new Uint8Array(sig))}`;
}

export async function verifyJwt(token, secret, expectedType = 'access') {
  const parts = String(token || '').split('.');
  if (parts.length !== 3) throw new Error('Invalid token');
  const [headerB64, bodyB64, sigB64] = parts;
  const signingInput = `${headerB64}.${bodyB64}`;
  const key = await crypto.subtle.importKey(
    'raw',
    encoder.encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['verify'],
  );
  const ok = await crypto.subtle.verify(
    'HMAC',
    key,
    b64UrlDecode(sigB64),
    encoder.encode(signingInput),
  );
  if (!ok) throw new Error('Invalid signature');
  const payload = JSON.parse(decoder.decode(b64UrlDecode(bodyB64)));
  const now = Math.floor(Date.now() / 1000);
  if (payload.exp && payload.exp < now) throw new Error('Token expired');
  if (expectedType && payload.type !== expectedType) throw new Error('Wrong token type');
  return payload;
}

export async function issueTokenPair(user, env) {
  const secret = requireJwtSecret(env);
  const base = { id: user.id, role: user.role || 'staff', email: user.email };
  const token = await signJwt({ ...base, type: 'access' }, secret, 60 * 60 * 24);
  const refresh = await signJwt({ ...base, type: 'refresh' }, secret, 60 * 60 * 24 * 14);
  return { token, access: token, refresh };
}
