/**
 * Task Manager Cloudflare Worker API backed by D1.
 *
 * Endpoints (all JSON):
 *   POST   /api/auth/register     { name, email, password }
 *   POST   /api/auth/login        { email, password }
 *   GET    /api/auth/me           (Authorization: Bearer <token>)
 *   PATCH  /api/auth/me           { name?, email? } (Authorization: Bearer <token>)
 *
 *   GET    /api/tasks             (Authorization: Bearer <token>)
 *   POST   /api/tasks             { title, description } (Authorization: Bearer <token>)
 *   PATCH  /api/tasks/:id         { title?, description?, isCompleted? } (Authorization: Bearer <token>)
 *   DELETE /api/tasks/:id         (Authorization: Bearer <token>)
 */
export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    const path = url.pathname;

    if (request.method === 'OPTIONS') {
      return new Response(null, {
        status: 204,
        headers: corsHeaders(),
      });
    }

    try {
      if (path === '/api/auth/register' && request.method === 'POST') {
        return handleRegister(request, env);
      }
      if (path === '/api/auth/login' && request.method === 'POST') {
        return handleLogin(request, env);
      }
      if (path === '/api/auth/me' && request.method === 'GET') {
        return handleGetMe(request, env);
      }
      if (path === '/api/auth/me' && request.method === 'PATCH') {
        return handleUpdateMe(request, env);
      }
      if (path === '/api/tasks' && request.method === 'GET') {
        return handleGetTasks(request, env);
      }
      if (path === '/api/tasks' && request.method === 'POST') {
        return handleCreateTask(request, env);
      }
      const taskIdMatch = path.match(/^\/api\/tasks\/(\d+)$/);
      if (taskIdMatch) {
        const id = parseInt(taskIdMatch[1], 10);
        if (request.method === 'PATCH') {
          return handleUpdateTask(request, env, id);
        }
        if (request.method === 'DELETE') {
          return handleDeleteTask(request, env, id);
        }
      }

      return jsonResponse({ success: false, message: 'Not found' }, 404);
    } catch (err) {
      console.error('Worker error:', err);
      return jsonResponse(
        { success: false, message: err.message || 'Server error' },
        500,
      );
    }
  },
};

/* ------------------------------------------------------------------ */
/* Helpers                                                            */
/* ------------------------------------------------------------------ */

function jsonResponse(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      'Content-Type': 'application/json',
      ...corsHeaders(),
    },
  });
}

function corsHeaders() {
  return {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization',
    'Access-Control-Allow-Methods': 'GET, POST, PATCH, DELETE, OPTIONS',
  };
}

function getBearerToken(request) {
  const auth = request.headers.get('Authorization');
  if (!auth || !auth.startsWith('Bearer ')) return null;
  return auth.slice(7);
}

async function getUserIdFromToken(request, env) {
  const token = getBearerToken(request);
  if (!token) return null;
  try {
    const payload = await verifyJwt(token, env.JWT_SECRET);
    return payload && typeof payload === 'object' ? String(payload.id) : null;
  } catch {
    return null;
  }
}

function base64UrlEncode(input) {
  let data;
  if (typeof input === 'string') {
    data = new TextEncoder().encode(input);
  } else if (input instanceof Uint8Array) {
    data = input;
  } else {
    data = new TextEncoder().encode(JSON.stringify(input));
  }
  let binary = '';
  for (let i = 0; i < data.length; i++) {
    binary += String.fromCharCode(data[i]);
  }
  return btoa(binary)
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/, '');
}

async function signJwt(payload, secret) {
  const header = base64UrlEncode({ alg: 'HS256', typ: 'JWT' });
  const body = base64UrlEncode(payload);
  const signingInput = `${header}.${body}`;
  const encoder = new TextEncoder();
  const key = await crypto.subtle.importKey(
    'raw',
    encoder.encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign'],
  );
  const signature = await crypto.subtle.sign('HMAC', key, encoder.encode(signingInput));
  const sigBytes = Array.from(new Uint8Array(signature));
  const sigBinary = sigBytes.map((b) => String.fromCharCode(b)).join('');
  const sig = btoa(sigBinary)
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/, '');
  return `${signingInput}.${sig}`;
}

async function verifyJwt(token, secret) {
  const parts = token.split('.');
  if (parts.length !== 3) throw new Error('Invalid token');
  const [headerB64, bodyB64, sigB64] = parts;
  const signingInput = `${headerB64}.${bodyB64}`;
  const encoder = new TextEncoder();
  const key = await crypto.subtle.importKey(
    'raw',
    encoder.encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['verify'],
  );
  const sigBytes = new Uint8Array(
    atob(sigB64.replace(/-/g, '+').replace(/_/g, '/'))
      .split('')
      .map((c) => c.charCodeAt(0)),
  );
  const valid = await crypto.subtle.verify(
    'HMAC',
    key,
    sigBytes,
    encoder.encode(signingInput),
  );
  if (!valid) throw new Error('Invalid signature');
  const decoded = atob(bodyB64.replace(/-/g, '+').replace(/_/g, '/'));
  return JSON.parse(decoded);
}

async function sha256(input) {
  const encoder = new TextEncoder();
  const digest = await crypto.subtle.digest('SHA-256', encoder.encode(input));
  const bytes = Array.from(new Uint8Array(digest));
  return bytes.map((b) => b.toString(16).padStart(2, '0')).join('');
}

/* ------------------------------------------------------------------ */
/* Auth                                                               */
/* ------------------------------------------------------------------ */

async function handleRegister(request, env) {
  const { name, email, password } = await request.json();

  if (!name || !email || !password) {
    return jsonResponse({ success: false, message: 'All fields are required' }, 400);
  }
  if (password.length < 6) {
    return jsonResponse({ success: false, message: 'Password must be at least 6 characters' }, 400);
  }

  const existing = await env.DB.prepare(
    'SELECT id FROM users WHERE email = ?'
  ).bind(email).first();
  if (existing) {
    return jsonResponse({ success: false, message: 'User already exists' }, 400);
  }

  const id = crypto.randomUUID();
  const passwordHash = await sha256(password);
  const createdAt = new Date().toISOString();

  await env.DB.prepare(
    'INSERT INTO users (id, name, email, password, created_at) VALUES (?, ?, ?, ?, ?)'
  ).bind(id, name, email, passwordHash, createdAt).run();

  const token = await signJwt({ id }, env.JWT_SECRET);

  return jsonResponse(
    {
      success: true,
      token,
      user: { id, name, email },
    },
    201,
  );
}

async function handleLogin(request, env) {
  const { email, password } = await request.json();

  if (!email || !password) {
    return jsonResponse({ success: false, message: 'Email and password are required' }, 401);
  }

  const user = await env.DB.prepare(
    'SELECT id, name, email, password FROM users WHERE email = ?'
  ).bind(email).first();
  if (!user) {
    return jsonResponse({ success: false, message: 'Invalid email or password' }, 401);
  }

  const passwordHash = await sha256(password);
  if (passwordHash !== user.password) {
    return jsonResponse({ success: false, message: 'Invalid email or password' }, 401);
  }

  const token = await signJwt({ id: user.id }, env.JWT_SECRET);

  return jsonResponse({
    success: true,
    token,
    user: { id: user.id, name: user.name, email: user.email },
  });
}

async function handleGetMe(request, env) {
  const userId = await getUserIdFromToken(request, env);
  if (!userId) {
    return jsonResponse({ success: false, message: 'Not authorized, no token' }, 401);
  }

  const user = await env.DB.prepare(
    'SELECT id, name, email FROM users WHERE id = ?'
  ).bind(userId).first();
  if (!user) {
    return jsonResponse({ success: false, message: 'User not found' }, 404);
  }

  return jsonResponse({
    success: true,
    user: { id: user.id, name: user.name, email: user.email },
  });
}

async function handleUpdateMe(request, env) {
  const userId = await getUserIdFromToken(request, env);
  if (!userId) {
    return jsonResponse({ success: false, message: 'Not authorized, no token' }, 401);
  }

  const { name, email } = await request.json();

  if (email) {
    const existing = await env.DB.prepare(
      'SELECT id FROM users WHERE email = ? AND id <> ?'
    ).bind(email, userId).first();
    if (existing) {
      return jsonResponse({ success: false, message: 'Email is already in use' }, 400);
    }
  }

  await env.DB.prepare(
    'UPDATE users SET name = COALESCE(?, name), email = COALESCE(?, email) WHERE id = ?'
  ).bind(name ?? null, email ?? null, userId).run();

  const user = await env.DB.prepare(
    'SELECT id, name, email FROM users WHERE id = ?'
  ).bind(userId).first();

  return jsonResponse({
    success: true,
    user: { id: user.id, name: user.name, email: user.email },
  });
}

/* ------------------------------------------------------------------ */
/* Tasks                                                              */
/* ------------------------------------------------------------------ */

async function handleGetTasks(request, env) {
  const userId = await getUserIdFromToken(request, env);
  if (!userId) {
    return jsonResponse({ success: false, message: 'Not authorized, no token' }, 401);
  }

  const tasks = await env.DB.prepare(
    'SELECT id, user_id AS userId, title, description, is_completed AS isCompleted, created_at AS createdAt FROM tasks WHERE user_id = ? ORDER BY id DESC'
  ).bind(userId).all();

  return jsonResponse({
    success: true,
    count: tasks.results.length,
    data: tasks.results,
  });
}

async function handleCreateTask(request, env) {
  const userId = await getUserIdFromToken(request, env);
  if (!userId) {
    return jsonResponse({ success: false, message: 'Not authorized, no token' }, 401);
  }

  const { title, description } = await request.json();
  if (!title) {
    return jsonResponse({ success: false, message: 'Title is required' }, 400);
  }

  const createdAt = new Date().toISOString();
  const result = await env.DB.prepare(
    'INSERT INTO tasks (user_id, title, description, is_completed, created_at) VALUES (?, ?, ?, 0, ?) RETURNING id, user_id AS userId, title, description, is_completed AS isCompleted, created_at AS createdAt'
  ).bind(userId, title, description ?? '', createdAt).first();

  return jsonResponse({ success: true, data: result }, 201);
}

async function handleUpdateTask(request, env, id) {
  const userId = await getUserIdFromToken(request, env);
  if (!userId) {
    return jsonResponse({ success: false, message: 'Not authorized, no token' }, 401);
  }

  const { title, description, isCompleted } = await request.json();
  const updates = [];
  const values = [];
  if (title !== undefined) { updates.push('title = ?'); values.push(title); }
  if (description !== undefined) { updates.push('description = ?'); values.push(description); }
  if (isCompleted !== undefined) { updates.push('is_completed = ?'); values.push(isCompleted ? 1 : 0); }
  if (updates.length === 0) {
    return jsonResponse({ success: false, message: 'No fields to update' }, 400);
  }

  values.push(id, userId);
  await env.DB.prepare(
    `UPDATE tasks SET ${updates.join(', ')} WHERE id = ? AND user_id = ?`
  ).bind(...values).run();

  const task = await env.DB.prepare(
    'SELECT id, user_id AS userId, title, description, is_completed AS isCompleted, created_at AS createdAt FROM tasks WHERE id = ? AND user_id = ?'
  ).bind(id, userId).first();
  if (!task) {
    return jsonResponse({ success: false, message: 'Task not found' }, 404);
  }

  return jsonResponse({ success: true, data: task });
}

async function handleDeleteTask(request, env, id) {
  const userId = await getUserIdFromToken(request, env);
  if (!userId) {
    return jsonResponse({ success: false, message: 'Not authorized, no token' }, 401);
  }

  const result = await env.DB.prepare(
    'DELETE FROM tasks WHERE id = ? AND user_id = ?'
  ).bind(id, userId).run();

  if (result.meta.changes === 0) {
    return jsonResponse({ success: false, message: 'Task not found' }, 404);
  }

  return jsonResponse({ success: true, message: 'Task deleted' });
}
