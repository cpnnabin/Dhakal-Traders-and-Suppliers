const { describe, it, before, after } = require('node:test');
const assert = require('node:assert/strict');
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');

const TMP_DB = path.resolve(__dirname, '../data/test-blog.sqlite');
try { fs.unlinkSync(TMP_DB); } catch { /* ignore */ }
try { fs.unlinkSync(TMP_DB + '-wal'); } catch { /* ignore */ }
try { fs.unlinkSync(TMP_DB + '-shm'); } catch { /* ignore */ }
process.env.TEST_DB_PATH = TMP_DB;

const app = require('../app');

let server;
let baseUrl;
let token;

async function req(method, urlPath, { body, authToken } = {}) {
  const headers = {};
  if (body !== undefined) headers['Content-Type'] = 'application/json';
  if (authToken) headers.Authorization = `Bearer ${authToken}`;
  const res = await fetch(`${baseUrl}${urlPath}`, {
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });
  const ct = res.headers.get('content-type') || '';
  const data = ct.includes('application/json') ? await res.json() : await res.text();
  return { status: res.status, data };
}

describe('Editable Blog CMS API & OG Share Routes', () => {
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
  });

  after(() => {
    if (server) server.close();
    try { fs.unlinkSync(TMP_DB); } catch { /* ignore */ }
    try { fs.unlinkSync(TMP_DB + '-wal'); } catch { /* ignore */ }
    try { fs.unlinkSync(TMP_DB + '-shm'); } catch { /* ignore */ }
  });

  it('seeds the 4 real crop articles (Kiwi, Timur, Ginger, Lemon) and supports OG share metadata', async () => {
    const list = await req('GET', '/api/blog');
    assert.equal(list.status, 200);
    assert.equal(list.data.data.length, 4);
    assert.equal(list.data.data[0].slug, 'bathan-kiwi-farming');
    assert.equal(list.data.data[1].slug, 'timur-guide');
    assert.ok(list.data.data.some((a) => a.slug === 'salyani-ginger-guide'));
    assert.ok(list.data.data.some((a) => a.slug === 'salyani-lemon-guide'));

    const og = await req('GET', '/share/blog/bathan-kiwi-farming');
    assert.equal(og.status, 200);
    assert.match(og.data, /og:title/);
    assert.match(og.data, /photo-1585059895524-72359e06133a/);
  });

  it('supports protected CRUD including editing text, cover photo, and extra gallery images', async () => {
    const unauth = await req('POST', '/api/blog', { body: { titleNe: 'Test' } });
    assert.equal(unauth.status, 401);

    const created = await req('POST', '/api/blog', {
      authToken: token,
      body: {
        slug: 'test-cms-post',
        cat: 'notices',
        titleNe: 'परीक्षण लेख',
        titleEn: 'Test CMS Post',
        img: '/uploads/cover.webp',
        gallery: [{ url: '/uploads/extra1.webp', captionNe: 'थप फोटो', captionEn: 'Extra photo' }],
        bodyNe: 'पहिलो अनुच्छेद।\n\n## उपशीर्षक\n\nदोस्रो अनुच्छेद।',
      },
    });
    assert.equal(created.status, 201);
    const id = created.data.data.id;

    const updated = await req('PUT', `/api/blog/${id}`, {
      authToken: token,
      body: { titleEn: 'Updated CMS Post', img: '/uploads/new-cover.webp' },
    });
    assert.equal(updated.status, 200);
    assert.equal(updated.data.data.titleEn, 'Updated CMS Post');
    assert.equal(updated.data.data.img, '/uploads/new-cover.webp');
    assert.equal(updated.data.data.gallery.length, 1);

    const del = await req('DELETE', `/api/blog/${id}`, { authToken: token });
    assert.equal(del.status, 200);
  });
});
