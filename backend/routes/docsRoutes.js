const express = require('express');
const router = express.Router();

const openApiSpec = {
  openapi: '3.0.3',
  info: {
    title: 'Dhakal Traders — Full-Phase Inventory Management API',
    version: '1.0.0',
    description:
      'REST API ported from PCPS inventory_management-main (Django DRF) to Express + SQLite (node:sqlite), extended with live storefront cart preview, atomic buy/sell checkout, CSV exports, and dashboard KPIs.',
  },
  servers: [{ url: 'http://localhost:5002', description: 'Local Development' }],
  components: {
    securitySchemes: {
      bearerAuth: { type: 'http', scheme: 'bearer', bearerFormat: 'JWT' },
    },
  },
  paths: {
    '/health': { get: { summary: 'Health check', tags: ['System'], responses: { 200: { description: 'OK' } } } },
    '/api/auth/register': { post: { summary: 'Register user (returns access + refresh tokens)', tags: ['Auth'] } },
    '/api/auth/login': { post: { summary: 'Login user (returns access + refresh tokens)', tags: ['Auth'] } },
    '/api/token/refresh': { post: { summary: 'Refresh JWT access token', tags: ['Auth'] } },
    '/api/inventory/summary': { get: { summary: 'cPanel dashboard KPIs & low-stock alerts', tags: ['Inventory'], security: [{ bearerAuth: [] }] } },
    '/api/inventory/categories/public': { get: { summary: 'Public dynamic category list', tags: ['Categories'] } },
    '/api/inventory/categories': {
      get: { summary: 'List categories (?search=&name=&slug=)', tags: ['Categories'], security: [{ bearerAuth: [] }] },
      post: { summary: 'Create category', tags: ['Categories'], security: [{ bearerAuth: [] }] },
    },
    '/api/inventory/categories/{id}': {
      get: { summary: 'Retrieve category', tags: ['Categories'], security: [{ bearerAuth: [] }] },
      put: { summary: 'Update category', tags: ['Categories'], security: [{ bearerAuth: [] }] },
      patch: { summary: 'Partial update category', tags: ['Categories'], security: [{ bearerAuth: [] }] },
      delete: { summary: 'Delete category (blocked if products exist)', tags: ['Categories'], security: [{ bearerAuth: [] }] },
    },
    '/api/inventory/suppliers': {
      get: { summary: 'List suppliers (?search=&name=&contact_email=)', tags: ['Suppliers'], security: [{ bearerAuth: [] }] },
      post: { summary: 'Create supplier', tags: ['Suppliers'], security: [{ bearerAuth: [] }] },
    },
    '/api/inventory/suppliers/{id}': {
      get: { summary: 'Retrieve supplier', tags: ['Suppliers'], security: [{ bearerAuth: [] }] },
      put: { summary: 'Update supplier', tags: ['Suppliers'], security: [{ bearerAuth: [] }] },
      patch: { summary: 'Partial update supplier', tags: ['Suppliers'], security: [{ bearerAuth: [] }] },
      delete: { summary: 'Delete supplier', tags: ['Suppliers'], security: [{ bearerAuth: [] }] },
    },
    '/api/inventory/customers': {
      get: { summary: 'List customers (?search=&name=&email=)', tags: ['Customers'], security: [{ bearerAuth: [] }] },
      post: { summary: 'Create customer', tags: ['Customers'], security: [{ bearerAuth: [] }] },
    },
    '/api/inventory/customers/{id}': {
      get: { summary: 'Retrieve customer', tags: ['Customers'], security: [{ bearerAuth: [] }] },
      put: { summary: 'Update customer', tags: ['Customers'], security: [{ bearerAuth: [] }] },
      patch: { summary: 'Partial update customer', tags: ['Customers'], security: [{ bearerAuth: [] }] },
      delete: { summary: 'Delete customer', tags: ['Customers'], security: [{ bearerAuth: [] }] },
    },
    '/api/inventory/products': {
      get: { summary: 'List products (?search=&category=&category_id=&supplier_id=&low_stock=true)', tags: ['Products'] },
      post: { summary: 'Create product', tags: ['Products'], security: [{ bearerAuth: [] }] },
    },
    '/api/inventory/products/export': {
      get: { summary: 'Export products as CSV', tags: ['Products'], security: [{ bearerAuth: [] }] },
    },
    '/api/inventory/products/{id}': {
      get: { summary: 'Retrieve product', tags: ['Products'] },
      put: { summary: 'Update product', tags: ['Products'], security: [{ bearerAuth: [] }] },
      patch: { summary: 'Update price, stock, unit or details', tags: ['Products'], security: [{ bearerAuth: [] }] },
      delete: { summary: 'Delete product', tags: ['Products'], security: [{ bearerAuth: [] }] },
    },
    '/api/inventory/orders/preview': {
      post: { summary: 'Preview cart totals & live DB stock without mutating stock', tags: ['Orders'] },
    },
    '/api/inventory/orders': {
      get: { summary: 'List orders (?search=&order_type=&status=&customer_id=&supplier_id=)', tags: ['Orders'], security: [{ bearerAuth: [] }] },
      post: { summary: 'Create sale (guest ok) or purchase (JWT required) order atomically', tags: ['Orders'] },
    },
    '/api/inventory/orders/export': {
      get: { summary: 'Export orders as CSV', tags: ['Orders'], security: [{ bearerAuth: [] }] },
    },
    '/api/inventory/orders/{id}': {
      get: { summary: 'Retrieve order by ID', tags: ['Orders'], security: [{ bearerAuth: [] }] },
      put: { summary: 'Update order status / notes / total', tags: ['Orders'], security: [{ bearerAuth: [] }] },
      patch: { summary: 'Partial update order', tags: ['Orders'], security: [{ bearerAuth: [] }] },
      delete: { summary: 'Delete order (?restoreStock=true to reverse stock)', tags: ['Orders'], security: [{ bearerAuth: [] }] },
    },
  },
};

router.get('/api/openapi.json', (req, res) => res.json(openApiSpec));

router.get('/swagger', (req, res) => {
  const rows = Object.entries(openApiSpec.paths)
    .flatMap(([path, methods]) =>
      Object.entries(methods).map(([method, info]) => ({
        method: method.toUpperCase(),
        path,
        tag: (info.tags && info.tags[0]) || 'General',
        summary: info.summary || '',
        auth: Boolean(info.security),
      })),
    );

  const html = `<!doctype html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <title>Dhakal Inventory API Docs</title>
  <style>
    body { font-family: system-ui, -apple-system, sans-serif; margin: 0; background: #f8fafc; color: #0f172a; }
    header { background: linear-gradient(135deg, #003371, #001e49); color: #fff; padding: 28px 36px; }
    header h1 { margin: 0 0 6px; font-size: 24px; }
    header p { margin: 0; color: #bae6fd; font-size: 14px; }
    main { max-width: 1080px; margin: 28px auto; padding: 0 24px 48px; }
    .card { background: #fff; border: 1px solid #e2e8f0; border-radius: 14px; overflow: hidden; box-shadow: 0 4px 14px rgba(0,0,0,0.04); }
    table { width: 100%; border-collapse: collapse; font-size: 13.5px; }
    th, td { padding: 12px 14px; border-bottom: 1px solid #f1f5f9; text-align: left; }
    th { background: #f1f5f9; font-size: 11px; text-transform: uppercase; letter-spacing: 0.08em; color: #475569; }
    .m { display: inline-block; min-width: 62px; text-align: center; padding: 3px 8px; border-radius: 6px; font-weight: 800; font-size: 11px; }
    .GET { background: #e0f2fe; color: #075985; }
    .POST { background: #dcfce7; color: #166534; }
    .PUT, .PATCH { background: #fef3c7; color: #92400e; }
    .DELETE { background: #fee2e2; color: #991b1b; }
    .lock { font-size: 11px; font-weight: 700; color: #003371; background: #e0f2fe; padding: 2px 8px; border-radius: 999px; }
    .pub { font-size: 11px; font-weight: 700; color: #065f46; background: #dcfce7; padding: 2px 8px; border-radius: 999px; }
    code { font-family: ui-monospace, SFMono-Regular, monospace; font-size: 13px; color: #003371; }
    a { color: #00b4d8; }
  </style>
</head>
<body>
  <header>
    <h1>${openApiSpec.info.title}</h1>
    <p>${openApiSpec.info.description} · <a href="/api/openapi.json">OpenAPI JSON</a></p>
  </header>
  <main>
    <div class="card">
      <table>
        <thead><tr><th>Method</th><th>Endpoint</th><th>Group</th><th>Access</th><th>Description</th></tr></thead>
        <tbody>
          ${rows
            .map(
              (r) => `<tr>
                <td><span class="m ${r.method}">${r.method}</span></td>
                <td><code>${r.path}</code></td>
                <td>${r.tag}</td>
                <td>${r.auth ? '<span class="lock">JWT</span>' : '<span class="pub">Public</span>'}</td>
                <td>${r.summary}</td>
              </tr>`,
            )
            .join('')}
        </tbody>
      </table>
    </div>
  </main>
</body>
</html>`;
  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  res.send(html);
});

module.exports = router;
