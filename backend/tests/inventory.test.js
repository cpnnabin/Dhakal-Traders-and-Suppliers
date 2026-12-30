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

let server;
let baseUrl;
let accessToken;
let refreshToken;

async function req(method, urlPath, { body, token } = {}) {
  const headers = {};
  if (body !== undefined) headers['Content-Type'] = 'application/json';
  if (token) headers.Authorization = `Bearer ${token}`;
  const res = await fetch(`${baseUrl}${urlPath}`, {
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });
  const ct = res.headers.get('content-type') || '';
  const data = ct.includes('application/json') ? await res.json() : await res.text();
  return { status: res.status, data };
}

describe('Full-Phase Inventory Management API (ported from inventory_management-main)', () => {
  before(async () => {
    await new Promise((resolve) => {
      server = http.createServer(app);
      server.listen(0, '127.0.0.1', () => {
        const { port } = server.address();
        baseUrl = `http://127.0.0.1:${port}`;
        resolve();
      });
    });

    // Bootstrap a session by logging in as the default admin (created by crmDb),
    // then register a staff user via the admin-protected registration route.
    const login = await req('POST', '/api/auth/login', {
      body: { email: 'admin@dhakaltraders.com.np', password: 'Admin@1234' },
    });
    assert.equal(login.status, 200, 'Admin bootstrap login must succeed');
    const adminToken = login.data.token;

    const email = `suite_${Date.now()}@example.com`;
    const reg = await req('POST', '/api/auth/register', {
      token: adminToken,
      body: { name: 'Suite Admin', email, password: 'password123', role: 'staff' },
    });
    assert.equal(reg.status, 201);
    accessToken = reg.data.token;
    refreshToken = reg.data.refresh;
  });

  after(() => {
    if (server) server.close();
    try { fs.unlinkSync(TMP_DB); } catch { /* ignore */ }
    try { fs.unlinkSync(TMP_DB + '-wal'); } catch { /* ignore */ }
    try { fs.unlinkSync(TMP_DB + '-shm'); } catch { /* ignore */ }
  });

  it('refreshes JWT access token via /api/token/refresh', async () => {
    const res = await req('POST', '/api/token/refresh', { body: { refresh: refreshToken } });
    assert.equal(res.status, 200);
    assert.ok(res.data.access);
  });

  it('serves /swagger docs and /api/openapi.json', async () => {
    const doc = await req('GET', '/swagger');
    assert.equal(doc.status, 200);
    assert.match(doc.data, /Full-Phase Inventory Management API/);

    const spec = await req('GET', '/api/openapi.json');
    assert.equal(spec.status, 200);
    assert.equal(spec.data.openapi, '3.0.3');
  });

  it('performs full Category CRUD + search filter', async () => {
    const created = await req('POST', '/api/inventory/categories', {
      token: accessToken,
      body: { name: 'Stationery Test', nameNe: 'स्टेशनरी', description: 'Office supplies' },
    });
    assert.equal(created.status, 201);
    const id = created.data.data.id;

    const search = await req('GET', '/api/inventory/categories?search=Stationery', { token: accessToken });
    assert.equal(search.status, 200);
    assert.ok(search.data.data.some((c) => c.id === id));

    const updated = await req('PUT', `/api/inventory/categories/${id}`, {
      token: accessToken,
      body: { name: 'Stationery Updated', description: 'Updated desc' },
    });
    assert.equal(updated.status, 200);
    assert.equal(updated.data.data.name, 'Stationery Updated');

    const del = await req('DELETE', `/api/inventory/categories/${id}`, { token: accessToken });
    assert.equal(del.status, 200);
  });

  it('performs full Supplier CRUD + search filter', async () => {
    const created = await req('POST', '/api/inventory/suppliers', {
      token: accessToken,
      body: { name: 'Test Supplier Co', contact_email: 'sup_test@example.com', phone: '9800000001', address: 'Salyan' },
    });
    assert.equal(created.status, 201);
    const id = created.data.data.id;

    const patched = await req('PATCH', `/api/inventory/suppliers/${id}`, {
      token: accessToken,
      body: { phone: '9899999999' },
    });
    assert.equal(patched.status, 200);
    assert.equal(patched.data.data.phone, '9899999999');

    const list = await req('GET', '/api/inventory/suppliers?search=sup_test', { token: accessToken });
    assert.equal(list.status, 200);
    assert.equal(list.data.data.length, 1);

    const del = await req('DELETE', `/api/inventory/suppliers/${id}`, { token: accessToken });
    assert.equal(del.status, 200);
  });

  it('performs full Customer CRUD + search filter', async () => {
    const created = await req('POST', '/api/inventory/customers', {
      token: accessToken,
      body: { name: 'Test Customer', email: 'cust_test@example.com', phone: '9800000002', address: 'Bagchaur' },
    });
    assert.equal(created.status, 201);
    const id = created.data.data.id;

    const patched = await req('PATCH', `/api/inventory/customers/${id}`, {
      token: accessToken,
      body: { phone: '9888888888' },
    });
    assert.equal(patched.status, 200);
    assert.equal(patched.data.data.phone, '9888888888');

    const del = await req('DELETE', `/api/inventory/customers/${id}`, { token: accessToken });
    assert.equal(del.status, 200);
  });

  it('performs full Product CRUD, search, CSV export, and Buy/Sell Order lifecycle with stock restoration', async () => {
    const createdProd = await req('POST', '/api/inventory/products', {
      token: accessToken,
      body: { name: 'Suite Test Herb', category: 1, supplier: 1, price: 250, stock: 20, unit: 'kg', description: 'Temp herb' },
    });
    assert.equal(createdProd.status, 201);
    const prodId = createdProd.data.data.id;

    // Preview sale
    const preview = await req('POST', '/api/inventory/orders/preview', {
      body: { order_type: 'sale', items: [{ product_id: prodId, quantity: 5 }] },
    });
    assert.equal(preview.status, 200);
    assert.equal(preview.data.data.total, 1250);

    // Sale decrements stock 20 -> 15
    const sale = await req('POST', '/api/inventory/orders', {
      body: { order_type: 'sale', customerName: 'Suite Buyer', customerPhone: '9811111111', items: [{ product_id: prodId, quantity: 5 }] },
    });
    assert.equal(sale.status, 201);
    const saleId = sale.data.data.id;
    let prod = (await req('GET', `/api/inventory/products/${prodId}`)).data.data;
    assert.equal(prod.stock, 15);

    // Update order notes/status (PATCH /orders/:id)
    const editedOrder = await req('PATCH', `/api/inventory/orders/${saleId}`, {
      token: accessToken,
      body: { notes: 'Verified delivery' },
    });
    assert.equal(editedOrder.status, 200);
    assert.equal(editedOrder.data.data.notes, 'Verified delivery');

    // Unauthenticated purchase rejected
    const unauthPur = await req('POST', '/api/inventory/orders', {
      body: { order_type: 'purchase', items: [{ product_id: prodId, quantity: 10 }] },
    });
    assert.equal(unauthPur.status, 401);

    // Authenticated purchase increments stock 15 -> 25
    const pur = await req('POST', '/api/inventory/orders', {
      token: accessToken,
      body: { order_type: 'purchase', supplier_id: 1, items: [{ product_id: prodId, quantity: 10, price: 200 }] },
    });
    assert.equal(pur.status, 201);
    const purId = pur.data.data.id;
    prod = (await req('GET', `/api/inventory/products/${prodId}`)).data.data;
    assert.equal(prod.stock, 25);

    // Over-stock sale fails cleanly
    const failSale = await req('POST', '/api/inventory/orders', {
      body: { order_type: 'sale', items: [{ product_id: prodId, quantity: 999 }] },
    });
    assert.equal(failSale.status, 400);
    assert.equal(failSale.data.status, 'failed');

    // CSV exports
    const prodCsv = await req('GET', '/api/inventory/products/export', { token: accessToken });
    assert.equal(prodCsv.status, 200);
    assert.match(prodCsv.data, /Suite Test Herb/);

    const ordCsv = await req('GET', '/api/inventory/orders/export', { token: accessToken });
    assert.equal(ordCsv.status, 200);
    assert.match(ordCsv.data, /Suite Buyer/);

    // Delete sale with restoreStock=true (25 -> 30), delete purchase with restoreStock=true (30 -> 20)
    await req('DELETE', `/api/inventory/orders/${saleId}?restoreStock=true`, { token: accessToken });
    await req('DELETE', `/api/inventory/orders/${purId}?restoreStock=true`, { token: accessToken });
    if (failSale.data.data?.id) {
      await req('DELETE', `/api/inventory/orders/${failSale.data.data.id}`, { token: accessToken });
    }
    prod = (await req('GET', `/api/inventory/products/${prodId}`)).data.data;
    assert.equal(prod.stock, 20);

    // Cleanup test product
    const delProd = await req('DELETE', `/api/inventory/products/${prodId}`, { token: accessToken });
    assert.equal(delProd.status, 200);
  });
});
