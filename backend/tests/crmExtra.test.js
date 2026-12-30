const { describe, it, before, after } = require('node:test');
const assert = require('node:assert/strict');
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');

const TMP_DB = path.resolve(__dirname, '../data/test-crm-extra.sqlite');
try { fs.unlinkSync(TMP_DB); } catch { /* ignore */ }
try { fs.unlinkSync(TMP_DB + '-wal'); } catch { /* ignore */ }
try { fs.unlinkSync(TMP_DB + '-shm'); } catch { /* ignore */ }
process.env.TEST_DB_PATH = TMP_DB;
process.env.ENCRYPTION_KEY = '0123456789abcdef0123456789abcdef0123456789abcdef0123456789abcdef';
delete process.env.AUTOMATION_CRON_SECRET;

const app = require('../app');
const { enqueuePendingAutomation } = require('../models/crmExtraDb');

let server;
let baseUrl;
let token;
let refreshToken;

async function req(method, urlPath, { body, authToken, headers = {} } = {}) {
  const hdrs = { ...headers };
  if (body !== undefined) hdrs['Content-Type'] = 'application/json';
  if (authToken) hdrs.Authorization = `Bearer ${authToken}`;
  const res = await fetch(`${baseUrl}${urlPath}`, {
    method,
    headers: hdrs,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });
  const data = await res.json();
  return { status: res.status, data };
}

describe('Extended CRM Modules & wacrm Bridge', () => {
  before(async () => {
    await new Promise((resolve) => {
      server = http.createServer(app);
      server.listen(0, '127.0.0.1', () => {
        baseUrl = `http://127.0.0.1:${server.address().port}`;
        resolve();
      });
    });

    const login = await req('POST', '/api/auth/login', {
      body: { email: 'admin@dhakaltraders.com.np', password: 'Admin@1234' },
    });
    assert.equal(login.status, 200);
    token = login.data.token;
    refreshToken = login.data.refresh;
  });

  after(() => {
    if (server) server.close();
    try { fs.unlinkSync(TMP_DB); } catch { /* ignore */ }
    try { fs.unlinkSync(TMP_DB + '-wal'); } catch { /* ignore */ }
    try { fs.unlinkSync(TMP_DB + '-shm'); } catch { /* ignore */ }
  });

  it('rejects refresh token on protected endpoints and access token on refresh', async () => {
    const r1 = await req('GET', '/api/crm/external-status', { authToken: refreshToken });
    assert.equal(r1.status, 401);

    const r2 = await req('POST', '/api/auth/refresh', { body: { refresh: token } });
    assert.equal(r2.status, 401);
  });

  it('supports WhatsApp Templates CRUD & sync', async () => {
    const created = await req('POST', '/api/crm/templates', {
      authToken: token,
      body: { name: 'test_promo_ne', language: 'ne', category: 'MARKETING', body_text: 'Hello {{1}}' },
    });
    assert.equal(created.status, 201);
    const id = created.data.data.id;

    const synced = await req('POST', '/api/crm/templates/sync', { authToken: token });
    assert.equal(synced.status, 200);
    assert.ok(synced.data.data.some((t) => t.id === id));

    const del = await req('DELETE', `/api/crm/templates/${id}`, { authToken: token });
    assert.equal(del.status, 200);
  });

  it('supports Flows CRUD and automation cron drain contract (503 / 401 / 200)', async () => {
    const f = await req('POST', '/api/crm/flows', {
      authToken: token,
      body: { name: 'Test Flow', trigger_keyword: 'price', status: 'active', steps: [{ type: 'reply', label: 'Send price' }] },
    });
    assert.equal(f.status, 201);
    const fid = f.data.data.id;

    const del = await req('DELETE', `/api/crm/flows/${fid}`, { authToken: token });
    assert.equal(del.status, 200);

    // 503 when secret unset
    const c503 = await req('GET', '/api/crm/automations/cron');
    assert.equal(c503.status, 503);

    process.env.AUTOMATION_CRON_SECRET = 'cron-test-secret-123';
    // 401 when missing/wrong
    const c401 = await req('GET', '/api/crm/automations/cron', { headers: { 'x-cron-secret': 'wrong' } });
    assert.equal(c401.status, 401);

    // 200 drains due pending row
    enqueuePendingAutomation({ contact_phone: '9857823400', delaySeconds: -5 });
    const c200 = await req('GET', '/api/crm/automations/cron', { headers: { 'x-cron-secret': 'cron-test-secret-123' } });
    assert.equal(c200.status, 200);
    assert.equal(c200.data.processed, 1);
  });

  it('encrypts and masks AI API keys and WhatsApp tokens at rest', async () => {
    const savedAi = await req('PUT', '/api/crm/ai', {
      authToken: token,
      body: { enabled: true, model: 'gpt-4o-mini', api_key: 'sk-test-secret-9876' },
    });
    assert.equal(savedAi.status, 200);
    assert.equal(savedAi.data.data.has_api_key, true);
    assert.equal(savedAi.data.data.api_key_masked, '••••••9876');
    assert.equal(JSON.stringify(savedAi.data).includes('sk-test-secret-9876'), false);

    const savedWa = await req('PUT', '/api/crm/whatsapp-config', {
      authToken: token,
      body: { phone_number_id: '1234567890', access_token: 'EAAG-super-secret-4321', verify_token: 'my-verify-9999' },
    });
    assert.equal(savedWa.status, 200);
    assert.equal(savedWa.data.data.access_token_masked, '••••••4321');
    assert.equal(savedWa.data.data.verify_token_masked, '••••••9999');
    assert.equal(JSON.stringify(savedWa.data).includes('EAAG-super-secret-4321'), false);
  });
});
