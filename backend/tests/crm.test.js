const { describe, it, before, after } = require('node:test');
const assert = require('node:assert/strict');
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');

// Use a temporary database so the real dev DB is never touched by tests.
// Must be set before requiring app (which loads inventoryDb/crmDb).
const TMP_DB = path.resolve(__dirname, '../data/test-tmp.sqlite');
try { fs.unlinkSync(TMP_DB); } catch { /* ignore */ }
try { fs.unlinkSync(TMP_DB + '-wal'); } catch { /* ignore */ }
try { fs.unlinkSync(TMP_DB + '-shm'); } catch { /* ignore */ }
process.env.TEST_DB_PATH = TMP_DB;

const app = require('../app');
const { findUserById } = require('../models/store');

let server;
let baseUrl;
let token;

async function req(method, path, { body, auth = true } = {}) {
  const headers = {};
  if (body !== undefined) headers['Content-Type'] = 'application/json';
  if (auth && token) headers.Authorization = `Bearer ${token}`;
  const res = await fetch(`${baseUrl}${path}`, {
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });
  return { status: res.status, data: await res.json() };
}

describe('CRM + Persisted Users/Tasks (ported from CRM / wacrm)', () => {
  before(async () => {
    await new Promise((resolve) => {
      server = http.createServer(app);
      server.listen(0, '127.0.0.1', () => {
        baseUrl = `http://127.0.0.1:${server.address().port}`;
        resolve();
      });
    });

    // Log in as the bootstrapped admin, then register a staff user via the
    // admin-protected registration route.
    const login = await req('POST', '/api/auth/login', {
      auth: false,
      body: { email: 'admin@dhakaltraders.com.np', password: 'Admin@1234' },
    });
    assert.equal(login.status, 200, 'Admin bootstrap login must succeed');
    token = login.data.token; // admin token

    const email = `crm_suite_${Date.now()}@example.com`;
    const reg = await req('POST', '/api/auth/register', {
      auth: true,
      body: { name: 'CRM Admin', email, password: 'password123', role: 'staff' },
    });
    assert.equal(reg.status, 201);
    token = reg.data.token; // switch to the new staff user's token
    // Confirm user persisted directly in SQLite (survives server restarts!)
    assert.ok(findUserById(reg.data.user.id));
  });

  after(() => {
    if (server) server.close();
    try { fs.unlinkSync(TMP_DB); } catch { /* ignore */ }
    try { fs.unlinkSync(TMP_DB + '-wal'); } catch { /* ignore */ }
    try { fs.unlinkSync(TMP_DB + '-shm'); } catch { /* ignore */ }
  });

  it('persists tasks in SQLite and supports full task CRUD', async () => {
    const created = await req('POST', '/api/tasks', {
      body: { title: 'Restock Timur', description: 'Check Salyan supplier' },
    });
    assert.equal(created.status, 201);
    const createdTask = created.data.data || created.data.task;
    const id = createdTask.id;

    const list = await req('GET', '/api/tasks');
    assert.equal(list.status, 200);
    const rows = list.data.data || list.data.tasks;
    assert.ok(rows.some((t) => t.id === id));

    const del = await req('DELETE', `/api/tasks/${id}`);
    assert.equal(del.status, 200);
  });

  it('supports CRM deals Kanban + convert deal to Sale Order', async () => {
    const dealRes = await req('POST', '/api/crm/deals', {
      body: {
        title: 'CRM Test Deal',
        customer_name: 'CRM Buyer',
        customer_phone: '9800001234',
        product_id: 2,
        quantity: 1,
        value: 1200,
        stage: 'quoted',
        source: 'whatsapp',
      },
    });
    assert.equal(dealRes.status, 201);
    const dealId = dealRes.data.data.id;

    const prodBefore = (await req('GET', '/api/inventory/products/2', { auth: false })).data.data.stock;

    const conv = await req('POST', `/api/crm/deals/${dealId}/convert`, { body: {} });
    assert.equal(conv.status, 201);
    assert.equal(conv.data.data.deal.stage, 'won');

    const orderId = conv.data.data.order.id;
    const prodAfter = (await req('GET', '/api/inventory/products/2', { auth: false })).data.data.stock;
    assert.equal(prodAfter, prodBefore - 1);

    // Cleanup deal & restore stock
    await req('DELETE', `/api/crm/deals/${dealId}`);
    await req('DELETE', `/api/inventory/orders/${orderId}?restoreStock=true`);
    const prodRestored = (await req('GET', '/api/inventory/products/2', { auth: false })).data.data.stock;
    assert.equal(prodRestored, prodBefore);
  });

  it('supports CRM tags, quick replies, webhooks, notifications, and overview KPIs', async () => {
    const tag = await req('POST', '/api/crm/tags', { body: { name: `TestTag_${Date.now()}`, color: '#003371' } });
    assert.equal(tag.status, 201);
    await req('DELETE', `/api/crm/tags/${tag.data.data.id}`);

    const qr = await req('POST', '/api/crm/quick-replies', {
      body: { title: 'Test Reply', category: 'sales', body: 'Hello from Dhakal Traders!' },
    });
    assert.equal(qr.status, 201);
    await req('DELETE', `/api/crm/quick-replies/${qr.data.data.id}`);

    const wh = await req('POST', '/api/crm/webhooks', {
      body: { url: 'https://example.com/hook', events: 'order.created' },
    });
    assert.equal(wh.status, 201);
    await req('DELETE', `/api/crm/webhooks/${wh.data.data.id}`);

    const ov = await req('GET', '/api/crm/overview');
    assert.equal(ov.status, 200);
    assert.ok(Array.isArray(ov.data.data.recentActivities));

    const notifs = await req('GET', '/api/crm/notifications');
    assert.equal(notifs.status, 200);
    const markAll = await req('POST', '/api/crm/notifications/read-all', { body: {} });
    assert.equal(markAll.status, 200);
  });
});
