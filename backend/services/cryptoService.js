const crypto = require('node:crypto');

let cachedDevKey = null;
let warnedDevKey = false;

const getKey = () => {
  const raw = String(process.env.ENCRYPTION_KEY || '').trim();
  if (/^[0-9a-fA-F]{64}$/.test(raw)) {
    return Buffer.from(raw, 'hex');
  }
  if (process.env.NODE_ENV === 'production') {
    throw new Error('ENCRYPTION_KEY (64 hex chars) is required in production');
  }
  if (!cachedDevKey) {
    // Deterministic dev-only fallback derived from JWT_SECRET so local restarts
    // can still decrypt previously saved dev tokens.
    const seed = process.env.JWT_SECRET || 'dhakal-local-dev-only-key';
    cachedDevKey = crypto.createHash('sha256').update(seed).digest();
    if (!warnedDevKey) {
      warnedDevKey = true;
      console.warn('[crypto] ENCRYPTION_KEY not set — using dev-derived key. Set 64-hex ENCRYPTION_KEY in production.');
    }
  }
  return cachedDevKey;
};

/**
 * Encrypt plaintext using AES-256-GCM (matches wacrm key-version format `v1:iv:tag:ct`).
 */
const encryptSecret = (plain) => {
  const value = String(plain || '');
  if (!value) return '';
  const key = getKey();
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv('aes-256-gcm', key, iv);
  const ct = Buffer.concat([cipher.update(value, 'utf8'), cipher.final()]);
  const tag = cipher.getAuthTag();
  return `v1:${iv.toString('hex')}:${tag.toString('hex')}:${ct.toString('hex')}`;
};

const decryptSecret = (stored) => {
  const raw = String(stored || '');
  if (!raw) return '';
  const parts = raw.split(':');
  if (parts.length !== 4 || parts[0] !== 'v1') return '';
  try {
    const key = getKey();
    const iv = Buffer.from(parts[1], 'hex');
    const tag = Buffer.from(parts[2], 'hex');
    const ct = Buffer.from(parts[3], 'hex');
    const decipher = crypto.createDecipheriv('aes-256-gcm', key, iv);
    decipher.setAuthTag(tag);
    return Buffer.concat([decipher.update(ct), decipher.final()]).toString('utf8');
  } catch {
    return '';
  }
};

const maskSecret = (stored) => {
  const plain = decryptSecret(stored);
  if (!plain) return '';
  if (plain.length <= 6) return '••••••';
  return `••••••${plain.slice(-4)}`;
};

module.exports = { encryptSecret, decryptSecret, maskSecret };
