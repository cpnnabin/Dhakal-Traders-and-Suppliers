const { describe, it, before, after } = require('node:test');
const assert = require('node:assert/strict');
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');

const TMP_DB = path.resolve(__dirname, '../data/test-seo.sqlite');
try { fs.unlinkSync(TMP_DB); } catch { /* ignore */ }
try { fs.unlinkSync(`${TMP_DB}-wal`); } catch { /* ignore */ }
try { fs.unlinkSync(`${TMP_DB}-shm`); } catch { /* ignore */ }
process.env.TEST_DB_PATH = TMP_DB;

const app = require('../app');

let server;
let baseUrl;
let token;

const req = async (urlPath, options = {}) => {
  const res = await fetch(`${baseUrl}${urlPath}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
  });
  const text = await res.text();
  let json = null;
  try { json = JSON.parse(text); } catch { /* plain text / xml */ }
  return { status: res.status, text, json, contentType: res.headers.get('content-type') || '' };
};

describe('DB-Backed SEO & AI Agent Discovery Endpoints', () => {
  before(async () => {
    server = http.createServer(app);
    await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
    baseUrl = `http://127.0.0.1:${server.address().port}`;

    const login = await req('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email: 'admin@dhakaltraders.com.np', password: 'Admin@1234' }),
    });
    assert.equal(login.status, 200);
    token = login.json.token;
    assert.ok(token, 'Expected JWT token from login');
  });

  after(async () => {
    await new Promise((resolve) => server.close(resolve));
    try { fs.unlinkSync(TMP_DB); } catch { /* ignore */ }
    try { fs.unlinkSync(`${TMP_DB}-wal`); } catch { /* ignore */ }
    try { fs.unlinkSync(`${TMP_DB}-shm`); } catch { /* ignore */ }
  });

  it('serves seeded Dipak Sharma / Bathan, Bagchaur-9, Salyan SEO bundle with JSON-LD @graph', async () => {
    const r = await req('/api/seo');
    assert.equal(r.status, 200);
    assert.equal(r.json.success, true);
    assert.equal(r.json.data.settings.authorName, 'Dipak Sharma');
    assert.ok(r.json.data.keywordsText.includes('Dipak Sharma'));
    assert.ok(r.json.data.keywordsText.includes('Bathan, Bagchaur-9, Salyan'));
    assert.ok(Array.isArray(r.json.data.jsonLd['@graph']));
    const person = r.json.data.jsonLd['@graph'].find((n) => n['@type'] === 'Person');
    assert.equal(person.name, 'Dipak Sharma');
  });

  it('serves /robots.txt, /sitemap.xml, /llms.txt, and /llms-full.txt for browsers and AI agents', async () => {
    const robots = await req('/robots.txt');
    assert.equal(robots.status, 200);
    assert.ok(robots.text.includes('GPTBot'));
    assert.ok(robots.text.includes('ClaudeBot'));
    assert.ok(robots.text.includes('DeepSeekBot'));
    assert.ok(robots.text.includes('PerplexityBot'));
    assert.ok(robots.text.includes('Google-Extended'));
    assert.ok(robots.text.includes('/llms.txt'));

    const sitemap = await req('/sitemap.xml');
    assert.equal(sitemap.status, 200);
    assert.ok(sitemap.contentType.includes('xml'));
    assert.ok(sitemap.text.includes('/blog/bathan-kiwi-farming'));
    assert.ok(sitemap.text.includes('/product/'));

    const llms = await req('/llms.txt');
    assert.equal(llms.status, 200);
    assert.ok(llms.text.includes('Dipak Sharma'));
    assert.ok(llms.text.includes('Bathan, Bagchaur-9, Salyan'));

    const llmsFull = await req('/llms-full.txt');
    assert.equal(llmsFull.status, 200);
    assert.ok(llmsFull.text.includes('Structured Data (Schema.org JSON-LD)'));
  });

  it('supports protected keyword add, bulk add, toggle, and delete', async () => {
    const add = await req('/api/seo/keywords', {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` },
      body: JSON.stringify({ keyword: 'Dipak Sharma Salyan Herbs Test', lang: 'en', groupName: 'ai', weight: 7 }),
    });
    assert.equal(add.status, 201);
    const id = add.json.data.id;

    const patch = await req(`/api/seo/keywords/${id}`, {
      method: 'PATCH',
      headers: { Authorization: `Bearer ${token}` },
      body: JSON.stringify({ active: false }),
    });
    assert.equal(patch.status, 200);
    assert.equal(patch.json.data.active, false);

    const del = await req(`/api/seo/keywords/${id}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${token}` },
    });
    assert.equal(del.status, 200);
  });
});
