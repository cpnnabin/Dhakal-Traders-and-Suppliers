/**
 * Dhakal Traders & Suppliers — Production Cloudflare Worker API (D1-backed).
 *
 * Deploy separately from frontend & admin:
 *   cd backend && npx wrangler deploy
 *
 * Bindings (see backend/wrangler.jsonc):
 *   env.DB               — Cloudflare D1 database (`dhakaltraders`)
 *   env.JWT_SECRET       — Secret set via `npx wrangler secret put JWT_SECRET`
 *   env.SITE_ORIGIN      — https://dhakaltradersandsuppliers.com.np
 *   env.ALLOWED_ORIGINS  — Comma-separated allowed CORS origins
 */

import { SITE_INFO, SERVICES, GALLERY } from './siteContent.js';
import { hashPassword, verifyPassword, verifyJwt, requireJwtSecret, issueTokenPair } from './security.js';

const AI_BOTS = [
  'GPTBot', 'OAI-SearchBot', 'ChatGPT-User', 'ClaudeBot', 'Claude-Web',
  'anthropic-ai', 'DeepSeekBot', 'PerplexityBot', 'Google-Extended',
  'Applebot-Extended', 'Meta-ExternalAgent', 'CCBot',
];

const STATIC_PATHS = [
  { path: '/', priority: '1.0', changefreq: 'daily' },
  { path: '/about-us', priority: '0.9', changefreq: 'weekly' },
  { path: '/about-us/introduction', priority: '0.85', changefreq: 'monthly' },
  { path: '/about-us/history', priority: '0.85', changefreq: 'monthly' },
  { path: '/about-us/mission-vision', priority: '0.85', changefreq: 'monthly' },
  { path: '/about-us/staff', priority: '0.8', changefreq: 'monthly' },
  { path: '/chairman', priority: '0.9', changefreq: 'weekly' },
  { path: '/shop', priority: '0.95', changefreq: 'daily' },
  { path: '/timur', priority: '0.95', changefreq: 'daily' },
  { path: '/timur-achar', priority: '0.85', changefreq: 'weekly' },
  { path: '/kiwi', priority: '0.85', changefreq: 'weekly' },
  { path: '/aalu', priority: '0.85', changefreq: 'weekly' },
  { path: '/suntala', priority: '0.85', changefreq: 'weekly' },
  { path: '/news-events', priority: '0.9', changefreq: 'daily' },
  { path: '/blog', priority: '0.9', changefreq: 'daily' },
  { path: '/programs', priority: '0.8', changefreq: 'monthly' },
  { path: '/admissions', priority: '0.8', changefreq: 'monthly' },
  { path: '/facilities', priority: '0.85', changefreq: 'monthly' },
  { path: '/facilities/daily-agricultural-supplies', priority: '0.8', changefreq: 'monthly' },
  { path: '/facilities/herb-collection', priority: '0.8', changefreq: 'monthly' },
  { path: '/facilities/timur-trade', priority: '0.85', changefreq: 'weekly' },
  { path: '/facilities/wholesale-transport', priority: '0.8', changefreq: 'monthly' },
  { path: '/gallery', priority: '0.7', changefreq: 'weekly' },
  { path: '/careers', priority: '0.6', changefreq: 'monthly' },
  { path: '/contact', priority: '0.9', changefreq: 'monthly' },
];

const safeArr = (val, fallback = []) => {
  if (Array.isArray(val)) return val;
  try {
    const p = JSON.parse(val || '[]');
    return Array.isArray(p) ? p : fallback;
  } catch {
    return fallback;
  }
};

const xmlEsc = (s) =>
  String(s || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');

const htmlEsc = (s) =>
  String(s || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

function corsHeaders(request, env) {
  const origin = request.headers.get('Origin') || '';
  const allowed = String(env.ALLOWED_ORIGINS || '')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
  const allowOrigin = !origin
    ? '*'
    : allowed.includes(origin) || origin.endsWith('.pages.dev')
      ? origin
      : allowed[0] || '*';
  return {
    'Access-Control-Allow-Origin': allowOrigin,
    'Access-Control-Allow-Credentials': 'true',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization',
    'Access-Control-Allow-Methods': 'GET, POST, PUT, PATCH, DELETE, OPTIONS',
    Vary: 'Origin',
  };
}

function json(data, status, request, env) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { 'Content-Type': 'application/json; charset=utf-8', ...corsHeaders(request, env) },
  });
}

function textResp(body, contentType, request, env, status = 200) {
  return new Response(body, {
    status,
    headers: { 'Content-Type': `${contentType}; charset=utf-8`, ...corsHeaders(request, env) },
  });
}

async function readJson(request) {
  try {
    return await request.json();
  } catch {
    return {};
  }
}

async function getAuthUser(request, env) {
  const auth = request.headers.get('Authorization') || '';
  if (!auth.startsWith('Bearer ')) return null;
  try {
    const payload = await verifyJwt(auth.slice(7), requireJwtSecret(env), 'access');
    return payload && payload.id ? { id: String(payload.id), role: payload.role || 'staff', email: payload.email || '' } : null;
  } catch {
    return null;
  }
}

function formatProduct(row) {
  if (!row) return null;
  return {
    ...row,
    highlight: Boolean(row.highlight),
    category: row.category_slug || row.category || '',
    categoryName: row.category_name || '',
    categoryNameNe: row.category_name_ne || '',
    supplierName: row.supplier_name || '',
    images: safeArr(row.images_json),
    variants: safeArr(row.variants_json),
    highlights: safeArr(row.highlights_json),
    specs: safeArr(row.specs_json),
    overviewEn: row.overview_en || '',
    overviewNe: row.overview_ne || '',
  };
}

function formatArticle(row) {
  if (!row) return null;
  return {
    id: row.id,
    slug: row.slug,
    cat: row.cat,
    featured: Boolean(row.featured),
    studioBg: Boolean(row.studio_bg),
    date: row.date_label,
    dateLabel: row.date_label,
    readTimeNe: row.read_time_ne,
    readTimeEn: row.read_time_en,
    tagNe: row.tag_ne,
    tagEn: row.tag_en,
    titleNe: row.title_ne,
    titleEn: row.title_en,
    excerptNe: row.excerpt_ne,
    excerptEn: row.excerpt_en,
    captionNe: row.caption_ne,
    captionEn: row.caption_en,
    img: row.img,
    gallery: safeArr(row.gallery_json),
    bodyNe: row.body_ne,
    bodyEn: row.body_en,
    published: Boolean(row.published),
    sortOrder: Number(row.sort_order || 0),
    updatedAt: row.updated_at,
  };
}

const ALLOWED_SECTION_KEYS = ['hero', 'about', 'services', 'specialty', 'hubSlides', 'faqs', 'gallery', 'location', 'pages'];

async function loadSectionsMap(db) {
  try {
    const res = await db.prepare('SELECT key, value_json FROM web_site_sections').all();
    const out = {};
    for (const r of res.results || []) {
      try {
        out[r.key] = JSON.parse(r.value_json);
      } catch { /* ignore malformed row */ }
    }
    return out;
  } catch {
    return {};
  }
}

function mergeEffectiveSiteSettings(s) {
  const o = SITE_INFO.owner;
  const b = SITE_INFO.brand;
  const cur = s || {};
  return {
    id: cur.id || 1,
    siteNameEn: cur.siteNameEn || b.nameEn,
    siteNameNe: cur.siteNameNe || b.nameNe,
    taglineEn: cur.taglineEn || b.taglineEn,
    taglineNe: cur.taglineNe || b.taglineNe,
    logoUrl: cur.logoUrl || b.logoUrl || '',
    ownerNameEn: cur.ownerNameEn || o.nameEn,
    ownerNameNe: cur.ownerNameNe || o.nameNe,
    ownerRoleEn: cur.ownerRoleEn || o.roleEn,
    ownerRoleNe: cur.ownerRoleNe || o.roleNe,
    ownerImageUrl: cur.ownerImageUrl || o.imageUrl || '',
    ownerHometownEn: cur.ownerHometownEn || o.hometownEn,
    ownerHometownNe: cur.ownerHometownNe || o.hometownNe,
    ownerHandle: cur.ownerHandle || o.handle,
    ownerWebsite: cur.ownerWebsite || o.website,
    ownerPhone: cur.ownerPhone || o.phone,
    ownerEmail: cur.ownerEmail || o.email,
    ownerSummaryEn: cur.ownerSummaryEn || o.summaryEn,
    ownerSummaryNe: cur.ownerSummaryNe || o.summaryNe,
    ownerBiography: cur.ownerBiography?.length ? cur.ownerBiography : (o.biography || []),
    ownerQuotes: cur.ownerQuotes?.length ? cur.ownerQuotes : (o.quotes || []),
    ownerMissionPoints: cur.ownerMissionPoints?.length ? cur.ownerMissionPoints : (o.missionPoints || []),
    ownerKpis: cur.ownerKpis?.length ? cur.ownerKpis : (o.kpis || []),
    updatedAt: cur.updatedAt || null,
  };
}

function formatSiteSettings(row) {
  if (!row) return null;
  return {
    id: row.id,
    siteNameEn: row.site_name_en,
    siteNameNe: row.site_name_ne,
    taglineEn: row.tagline_en,
    taglineNe: row.tagline_ne,
    logoUrl: row.logo_url,
    ownerNameEn: row.owner_name_en,
    ownerNameNe: row.owner_name_ne,
    ownerRoleEn: row.owner_role_en,
    ownerRoleNe: row.owner_role_ne,
    ownerImageUrl: row.owner_image_url,
    ownerHometownEn: row.owner_hometown_en,
    ownerHometownNe: row.owner_hometown_ne,
    ownerHandle: row.owner_handle,
    ownerWebsite: row.owner_website,
    ownerPhone: row.owner_phone,
    ownerEmail: row.owner_email,
    ownerSummaryEn: row.owner_summary_en,
    ownerSummaryNe: row.owner_summary_ne,
    ownerBiography: safeArr(row.owner_biography_json),
    ownerQuotes: safeArr(row.owner_quotes_json),
    ownerMissionPoints: safeArr(row.owner_mission_points_json),
    ownerKpis: safeArr(row.owner_kpis_json),
    updatedAt: row.updated_at,
  };
}

function formatSeoSettings(row) {
  if (!row) {
    return {
      siteTitle: 'Dhakal Traders & Suppliers | Dipak Sharma — Bathan, Bagchaur-9, Salyan',
      metaDescription: SITE_INFO.brand.taglineEn,
      canonicalBaseUrl: 'https://dhakaltradersandsuppliers.com.np',
      ogImage: '/images/timur-fresh-branch.jpg',
      authorName: 'Dipak Sharma',
      organizationName: 'Dhakal Traders & Suppliers',
      locationText: 'Bathan, Bagchaur-9, Salyan, Karnali Province, Nepal',
      geoRegion: 'NP-P6',
      geoPlacename: 'Bathan, Bagchaur-9, Salyan',
      geoLat: '28.4291147',
      geoLng: '82.3414681',
      robotsPolicy: 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1',
      allowAiBots: true,
      aiSummary: SITE_INFO.brand.taglineEn,
      socialLinks: [SITE_INFO.brand.website, SITE_INFO.brand.facebookUrl, SITE_INFO.brand.mapsUrl],
    };
  }
  return {
    id: row.id,
    siteTitle: row.site_title,
    metaDescription: row.meta_description,
    canonicalBaseUrl: (row.canonical_base_url || 'https://dhakaltradersandsuppliers.com.np').replace(/\/+$/, ''),
    ogImage: row.og_image,
    authorName: row.author_name,
    organizationName: row.organization_name,
    locationText: row.location_text,
    geoRegion: row.geo_region,
    geoPlacename: row.geo_placename,
    geoLat: row.geo_lat,
    geoLng: row.geo_lng,
    robotsPolicy: row.robots_policy,
    allowAiBots: Boolean(row.allow_ai_bots),
    aiSummary: row.ai_summary,
    socialLinks: safeArr(row.social_links_json),
    updatedAt: row.updated_at,
  };
}

function formatSeoKeyword(row) {
  return {
    id: row.id,
    keyword: row.keyword,
    lang: row.lang,
    groupName: row.group_name,
    weight: Number(row.weight || 5),
    active: Boolean(row.active),
    sortOrder: Number(row.sort_order || 0),
    updatedAt: row.updated_at,
  };
}

async function listProducts(db, { category, q } = {}) {
  let sql = `
    SELECT p.*, c.slug AS category_slug, c.name AS category_name, c.nameNe AS category_name_ne, s.name AS supplier_name
    FROM web_products p
    LEFT JOIN web_categories c ON c.id = p.category_id
    LEFT JOIN web_suppliers s ON s.id = p.supplier_id
  `;
  const where = [];
  const binds = [];
  if (category && category !== 'all') {
    where.push('(c.slug = ? OR p.category_id = ?)');
    binds.push(category, Number(category) || -1);
  }
  if (q) {
    where.push('(LOWER(p.nameEn) LIKE ? OR p.nameNe LIKE ? OR LOWER(p.descEn) LIKE ?)');
    const like = `%${String(q).toLowerCase()}%`;
    binds.push(like, `%${q}%`, like);
  }
  if (where.length) sql += ` WHERE ${where.join(' AND ')}`;
  sql += ' ORDER BY p.highlight DESC, p.id ASC';
  const res = await db.prepare(sql).bind(...binds).all();
  return (res.results || []).map(formatProduct);
}

async function getProductById(db, id) {
  const row = await db.prepare(`
    SELECT p.*, c.slug AS category_slug, c.name AS category_name, c.nameNe AS category_name_ne, s.name AS supplier_name
    FROM web_products p
    LEFT JOIN web_categories c ON c.id = p.category_id
    LEFT JOIN web_suppliers s ON s.id = p.supplier_id
    WHERE p.id = ?
  `).bind(Number(id)).first();
  if (!row) return null;
  const reviews = await db.prepare('SELECT * FROM web_product_reviews WHERE product_id = ? ORDER BY id DESC').bind(Number(id)).all();
  return { ...formatProduct(row), reviews: reviews.results || [] };
}

async function buildSeoBundle(db, env) {
  const [settingsRow, kwRes, products, articlesRes] = await Promise.all([
    db.prepare('SELECT * FROM web_seo_settings WHERE id = 1').first(),
    db.prepare('SELECT * FROM web_seo_keywords WHERE active = 1 ORDER BY weight DESC, sort_order ASC, id ASC').all(),
    listProducts(db),
    db.prepare('SELECT * FROM web_blog_articles WHERE published = 1 ORDER BY featured DESC, sort_order ASC, id DESC').all(),
  ]);
  const settings = formatSeoSettings(settingsRow);
  const keywords = (kwRes.results || []).map(formatSeoKeyword);
  const articles = (articlesRes.results || []).map(formatArticle);
  const baseUrl = settings.canonicalBaseUrl || env.SITE_ORIGIN || 'https://dhakaltradersandsuppliers.com.np';
  const orgId = `${baseUrl}/#organization`;
  const personId = `${baseUrl}/#dipak-sharma`;
  const kwList = keywords.map((k) => k.keyword);

  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WholesaleStore',
        '@id': orgId,
        name: settings.organizationName,
        alternateName: ['Dhakal Traders', 'ढकाल ट्रेडर्स एण्ड सप्लायर्स', 'ढकाल ट्रेडर्स सल्यान'],
        url: baseUrl,
        description: settings.aiSummary || settings.metaDescription,
        foundingDate: '2005',
        founder: { '@id': personId },
        telephone: SITE_INFO.brand.phones,
        email: SITE_INFO.brand.email,
        address: {
          '@type': 'PostalAddress',
          streetAddress: 'Bathan, Bagchaur Municipality-9',
          addressLocality: 'Bagchaur',
          addressRegion: 'Salyan, Karnali Province',
          addressCountry: 'NP',
        },
        geo: { '@type': 'GeoCoordinates', latitude: Number(settings.geoLat) || 28.4291147, longitude: Number(settings.geoLng) || 82.3414681 },
        areaServed: ['Bathan', 'Bagchaur', 'Salyan', 'Kapurkot', 'Srinagar', 'Tharmare', 'Karnali Province', 'Surkhet', 'Dang', 'Nepalgunj', 'Butwal', 'Bhairahawa', 'Pokhara', 'Kathmandu', 'Lumbini', 'Chitwan', 'Nepal'],
        sameAs: settings.socialLinks || [],
        keywords: kwList.slice(0, 60).join(', '),
      },
      {
        '@type': 'Person',
        '@id': personId,
        name: settings.authorName,
        alternateName: ['दिपक शर्मा', 'Dipak Sharma Salyan', 'Dipak Sharma Bathan'],
        jobTitle: 'Proprietor',
        worksFor: { '@id': orgId },
        homeLocation: { '@type': 'Place', name: settings.locationText },
        telephone: '+977-9857823400',
        email: 'dipak.sharma@dhakaltradersandsuppliers.com.np',
        url: `${baseUrl}/about-us#chairman`,
      },
      {
        '@type': 'WebSite',
        '@id': `${baseUrl}/#website`,
        url: baseUrl,
        name: settings.organizationName,
        description: settings.metaDescription,
        publisher: { '@id': orgId },
        inLanguage: ['ne', 'en'],
        keywords: kwList.join(', '),
      },
      {
        '@type': 'ItemList',
        name: 'Products Supplied by Dhakal Traders & Suppliers',
        itemListElement: products.slice(0, 12).map((p, i) => ({
          '@type': 'ListItem',
          position: i + 1,
          item: {
            '@type': 'Product',
            name: p.nameEn,
            alternateName: p.nameNe,
            description: p.descEn || p.subEn,
            url: `${baseUrl}/product/${p.id}`,
            offers: {
              '@type': 'Offer',
              priceCurrency: 'NPR',
              price: Number(p.price || 0),
              availability: Number(p.stock || 0) > 0 ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock',
              seller: { '@id': orgId },
            },
          },
        })),
      },
      {
        '@type': 'Blog',
        name: 'Dhakal Traders Field Guides & Salyan Agro Blog',
        url: `${baseUrl}/blog`,
        author: { '@id': personId },
        blogPost: articles.slice(0, 10).map((a) => ({
          '@type': 'BlogPosting',
          headline: a.titleEn || a.titleNe,
          alternativeHeadline: a.titleNe,
          url: `${baseUrl}/blog/${a.slug}`,
          datePublished: a.dateLabel,
          author: { '@id': personId },
          description: a.excerptEn || a.excerptNe,
        })),
      },
    ],
  };

  return { settings, keywords, keywordsText: kwList.join(', '), jsonLd, products, articles, baseUrl };
}

async function logNotifAndActivity(db, kind, title, message, entityType, entityId) {
  const now = new Date().toISOString();
  await db.batch([
    db.prepare('INSERT INTO web_crm_notifications (kind, title, message, is_read, created_at) VALUES (?, ?, ?, 0, ?)').bind(kind, title, message, now),
    db.prepare('INSERT INTO web_crm_activities (entity_type, entity_id, kind, title, detail, created_at) VALUES (?, ?, ?, ?, ?, ?)').bind(entityType, String(entityId || ''), kind, title, message, now),
  ]);
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const path = url.pathname.replace(/\/+$/, '') || '/';
    const method = request.method.toUpperCase();
    const db = env.DB;

    if (method === 'OPTIONS') {
      return new Response(null, { status: 204, headers: corsHeaders(request, env) });
    }

    try {
      // ── Health ──────────────────────────────────────────────────────────────
      if (path === '/health' || path === '/api/health') {
        return json({ status: 'ok', runtime: 'cloudflare-workers-d1', timestamp: new Date().toISOString() }, 200, request, env);
      }

      // ── SEO & AI Discovery Root Endpoints ───────────────────────────────────
      if (path === '/robots.txt' && method === 'GET') {
        const { settings, baseUrl } = await buildSeoBundle(db, env);
        const lines = [
          '# Dhakal Traders & Suppliers — Crawler & AI Agent Permissions',
          'User-agent: *', 'Allow: /', 'Disallow: /api/auth/', 'Disallow: /api/admin/', '',
          settings.allowAiBots ? '# AI Search & Assistant Agents (Allowed)' : '# AI Agents (Restricted)',
          ...AI_BOTS.flatMap((bot) => [`User-agent: ${bot}`, settings.allowAiBots ? 'Allow: /' : 'Disallow: /', '']),
          `Sitemap: ${baseUrl}/sitemap.xml`,
          `# AI Context Index: ${baseUrl}/llms.txt`,
          `# AI Full Knowledge: ${baseUrl}/llms-full.txt`,
        ];
        return textResp(lines.join('\n'), 'text/plain', request, env);
      }

      if (path === '/sitemap.xml' && method === 'GET') {
        const { baseUrl, products, articles } = await buildSeoBundle(db, env);
        const today = new Date().toISOString().slice(0, 10);
        const urls = [
          ...STATIC_PATHS.map((p) => ({ loc: `${baseUrl}${p.path}`, lastmod: today, changefreq: p.changefreq, priority: p.priority })),
          ...products.map((p) => ({ loc: `${baseUrl}/product/${p.id}`, lastmod: today, changefreq: 'daily', priority: '0.85' })),
          ...articles.map((a) => ({ loc: `${baseUrl}/blog/${a.slug}`, lastmod: (a.updatedAt || today).slice(0, 10), changefreq: 'weekly', priority: '0.85' })),
          { loc: `${baseUrl}/llms.txt`, lastmod: today, changefreq: 'weekly', priority: '0.5' },
        ];
        const body = urls.map((u) => `  <url>\n    <loc>${xmlEsc(u.loc)}</loc>\n    <lastmod>${u.lastmod}</lastmod>\n    <changefreq>${u.changefreq}</changefreq>\n    <priority>${u.priority}</priority>\n  </url>`).join('\n');
        return textResp(`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${body}\n</urlset>`, 'application/xml', request, env);
      }

      if (path === '/llms.txt' && method === 'GET') {
        const { settings, keywords, products, articles, baseUrl } = await buildSeoBundle(db, env);
        const grouped = {};
        for (const k of keywords) {
          if (!grouped[k.groupName]) grouped[k.groupName] = [];
          grouped[k.groupName].push(k.keyword);
        }
        const lines = [
          `# ${settings.organizationName}`, '',
          `> ${settings.aiSummary || settings.metaDescription}`, '',
          '## Key Entity Facts',
          `- **Proprietor:** ${settings.authorName} (दिपक शर्मा)`,
          `- **Location:** ${settings.locationText}`,
          `- **Established:** 2062 B.S. (2005 A.D.)`,
          `- **Phone / WhatsApp:** +977-9857823400, +977-9844966734`,
          `- **Email:** info@dhakaltradersandsuppliers.com.np, dipak.sharma@dhakaltradersandsuppliers.com.np`,
          `- **Website:** ${baseUrl}`, '',
          '## Live Products',
          ...products.map((p) => `- [${p.nameEn} (${p.nameNe || ''})](${baseUrl}/product/${p.id}): Rs. ${p.price}/${p.unit || 'kg'} — ${p.stock > 0 ? `${p.stock} ${p.unit || 'kg'} in stock` : 'Out of stock'}. ${p.descEn || ''}`),
          '', '## Published Field Guides & Blog',
          ...articles.map((a) => `- [${a.titleEn || a.titleNe}](${baseUrl}/blog/${a.slug}): ${a.excerptEn || a.excerptNe}`),
          '', '## Indexed Search Terms & Keywords',
          ...Object.entries(grouped).map(([g, list]) => `- **${g}:** ${list.join(', ')}`),
        ];
        return textResp(lines.join('\n'), 'text/plain', request, env);
      }

      if (path === '/llms-full.txt' && method === 'GET') {
        const { settings, keywords, products, articles, jsonLd, baseUrl } = await buildSeoBundle(db, env);
        const lines = [
          `# ${settings.organizationName} — Full AI Knowledge Reference`, '',
          settings.aiSummary || settings.metaDescription, '',
          '## Products',
          ...products.map((p) => `### ${p.nameEn}\n- URL: ${baseUrl}/product/${p.id}\n- Price: NPR ${p.price}/${p.unit || 'kg'}\n- Stock: ${p.stock}\n- ${p.descEn || ''}\n`),
          '## Blog Guides',
          ...articles.map((a) => `### ${a.titleEn || a.titleNe}\n- URL: ${baseUrl}/blog/${a.slug}\n- ${a.excerptEn || a.excerptNe}\n`),
          '## Keywords', keywords.map((k) => k.keyword).join(', '), '',
          '## Schema.org JSON-LD', JSON.stringify(jsonLd, null, 2),
        ];
        return textResp(lines.join('\n'), 'text/plain', request, env);
      }

      // ── Open Graph Social Share Previews ────────────────────────────────────
      if (path === '/share/blog' || path.startsWith('/share/blog/')) {
        const slug = path.replace('/share/blog', '').replace(/^\//, '').toLowerCase();
        const origin = (env.SITE_ORIGIN || 'https://dhakaltradersandsuppliers.com.np').replace(/\/+$/, '');
        const article = slug
          ? await db.prepare('SELECT * FROM web_blog_articles WHERE slug = ?').bind(slug).first()
          : null;
        const title = article ? `${article.title_ne || article.title_en} | Dhakal Traders` : 'ब्लग र लेखहरू | Dhakal Traders & Suppliers';
        const desc = article ? (article.excerpt_ne || article.excerpt_en) : 'टिमुर गाइड, किवी खेती रिपोर्ट, र सल्यानी कृषि जानकारी।';
        const rawImg = article?.img || '/images/timur-fresh-branch.jpg';
        const img = /^https?:\/\//i.test(rawImg) ? rawImg : `${origin}${rawImg}`;
        const target = article ? `${origin}/blog/${article.slug}` : `${origin}/blog`;
        const html = `<!doctype html><html lang="ne"><head><meta charset="utf-8" /><title>${htmlEsc(title)}</title>
<meta property="og:type" content="${article ? 'article' : 'website'}" /><meta property="og:title" content="${htmlEsc(title)}" />
<meta property="og:description" content="${htmlEsc(desc)}" /><meta property="og:image" content="${htmlEsc(img)}" />
<meta property="og:url" content="${htmlEsc(target)}" /><meta name="twitter:card" content="summary_large_image" />
<meta http-equiv="refresh" content="0;url=${htmlEsc(target)}" /></head><body><a href="${htmlEsc(target)}">${htmlEsc(title)}</a></body></html>`;
        return textResp(html, 'text/html', request, env);
      }

      // ── Auth ────────────────────────────────────────────────────────────────
      if (path === '/api/auth/register' && method === 'POST') {
        const requester = await getAuthUser(request, env);
        if (!requester || requester.role !== 'admin') {
          return json({ success: false, message: 'Public registration is disabled. Only an administrator can create accounts.' }, 403, request, env);
        }
        const { name, email, password, role: reqRole } = await readJson(request);
        const cleanEmail = String(email || '').trim().toLowerCase();
        if (!name || !cleanEmail || !password || String(password).length < 6) {
          return json({ success: false, message: 'Name, valid email, and password (6+ chars) are required' }, 400, request, env);
        }
        const exists = await db.prepare('SELECT id FROM web_users WHERE email = ?').bind(cleanEmail).first();
        if (exists) return json({ success: false, message: 'User already exists' }, 400, request, env);
        const id = crypto.randomUUID();
        const pwHash = await hashPassword(password);
        const now = new Date().toISOString();
        const role = reqRole === 'admin' ? 'admin' : 'staff';
        await db.prepare('INSERT INTO web_users (id, name, email, password, role, created_at) VALUES (?, ?, ?, ?, ?, ?)').bind(id, String(name).trim(), cleanEmail, pwHash, role, now).run();
        return json({ success: true, user: { id, name: String(name).trim(), email: cleanEmail, role } }, 201, request, env);
      }

      if (path === '/api/auth/login' && method === 'POST') {
        const { email, password } = await readJson(request);
        const cleanEmail = String(email || '').trim().toLowerCase();
        const user = await db.prepare('SELECT * FROM web_users WHERE email = ?').bind(cleanEmail).first();
        if (!user || !(await verifyPassword(password, user.password))) {
          return json({ success: false, message: 'Invalid email or password' }, 401, request, env);
        }
        const tokens = await issueTokenPair(user, env);
        return json({ success: true, ...tokens, user: { id: user.id, name: user.name, email: user.email, role: user.role || 'staff' } }, 200, request, env);
      }

      if (path === '/api/token/refresh' && method === 'POST') {
        const { refresh } = await readJson(request);
        if (!refresh) return json({ success: false, message: 'Refresh token required' }, 401, request, env);
        try {
          const payload = await verifyJwt(refresh, requireJwtSecret(env), 'refresh');
          const user = await db.prepare('SELECT id, name, email, role FROM web_users WHERE id = ?').bind(payload.id).first();
          if (!user) return json({ success: false, message: 'User not found' }, 401, request, env);
          const tokens = await issueTokenPair(user, env);
          return json({ success: true, ...tokens, user }, 200, request, env);
        } catch {
          return json({ success: false, message: 'Invalid refresh token' }, 401, request, env);
        }
      }

      if (path === '/api/auth/me' && method === 'GET') {
        const user = await getAuthUser(request, env);
        if (!user) return json({ success: false, message: 'Not authorized' }, 401, request, env);
        const row = await db.prepare('SELECT id, name, email, role FROM web_users WHERE id = ?').bind(user.id).first();
        if (!row) return json({ success: false, message: 'User not found' }, 404, request, env);
        return json({ success: true, user: row }, 200, request, env);
      }

      // ── Public Website Data ─────────────────────────────────────────────────
      if (path === '/api/website' && method === 'GET') {
        const [settingsRow, products, catRes, teamRes, sections] = await Promise.all([
          db.prepare('SELECT * FROM web_site_settings WHERE id = 1').first(),
          listProducts(db),
          db.prepare('SELECT * FROM web_categories ORDER BY id ASC').all(),
          db.prepare('SELECT * FROM web_team_members WHERE is_visible = 1 ORDER BY sort_order ASC, id ASC').all(),
          loadSectionsMap(db),
        ]);
        const s = mergeEffectiveSiteSettings(formatSiteSettings(settingsRow));
        const brand = { ...SITE_INFO.brand };
        const owner = { ...SITE_INFO.owner };
        if (s.logoUrl) brand.logoUrl = s.logoUrl;
        if (s.siteNameEn) brand.nameEn = s.siteNameEn;
        if (s.siteNameNe) brand.nameNe = s.siteNameNe;
        if (s.taglineEn) brand.taglineEn = s.taglineEn;
        if (s.taglineNe) brand.taglineNe = s.taglineNe;
        if (s.ownerImageUrl) owner.imageUrl = s.ownerImageUrl;
        if (s.ownerNameEn) owner.nameEn = s.ownerNameEn;
        if (s.ownerNameNe) owner.nameNe = s.ownerNameNe;
        if (s.ownerRoleEn) owner.roleEn = s.ownerRoleEn;
        if (s.ownerRoleNe) owner.roleNe = s.ownerRoleNe;
        if (s.ownerHometownEn) owner.hometownEn = s.ownerHometownEn;
        if (s.ownerHometownNe) owner.hometownNe = s.ownerHometownNe;
        if (s.ownerPhone) owner.phone = s.ownerPhone;
        if (s.ownerEmail) owner.email = s.ownerEmail;
        if (s.ownerWebsite) owner.website = s.ownerWebsite;
        if (s.ownerSummaryEn) owner.summaryEn = s.ownerSummaryEn;
        if (s.ownerSummaryNe) owner.summaryNe = s.ownerSummaryNe;
        if (s.ownerBiography?.length) owner.biography = s.ownerBiography;
        if (s.ownerQuotes?.length) owner.quotes = s.ownerQuotes;
        if (s.ownerMissionPoints?.length) owner.missionPoints = s.ownerMissionPoints;
        if (s.ownerKpis?.length) owner.kpis = s.ownerKpis;
        const liveServices = Array.isArray(sections.services) && sections.services.length ? sections.services : SERVICES;
        const liveGallery = Array.isArray(sections.gallery) && sections.gallery.length ? sections.gallery : GALLERY;
        return json({
          success: true,
          data: {
            siteInfo: { ...SITE_INFO, brand, owner },
            team: teamRes.results || [],
            products,
            categories: catRes.results || [],
            services: liveServices,
            gallery: liveGallery,
            hero: sections.hero || null,
            about: sections.about || null,
            specialty: sections.specialty || null,
            hubSlides: Array.isArray(sections.hubSlides) ? sections.hubSlides : null,
            faqs: Array.isArray(sections.faqs) ? sections.faqs : null,
            location: sections.location || null,
            pages: sections.pages || null,
            sections,
          },
        }, 200, request, env);
      }

      if (path === '/api/website/sections' && method === 'GET') {
        const sections = await loadSectionsMap(db);
        return json({ success: true, data: sections }, 200, request, env);
      }

      if (path === '/api/website/products' && method === 'GET') {
        const data = await listProducts(db);
        return json({ success: true, count: data.length, data }, 200, request, env);
      }
      if (path === '/api/website/services' && method === 'GET') {
        const sections = await loadSectionsMap(db);
        const items = Array.isArray(sections.services) && sections.services.length ? sections.services : SERVICES;
        return json({ success: true, count: items.length, data: items }, 200, request, env);
      }
      if (path === '/api/website/gallery' && method === 'GET') {
        const sections = await loadSectionsMap(db);
        const items = Array.isArray(sections.gallery) && sections.gallery.length ? sections.gallery : GALLERY;
        return json({ success: true, count: items.length, data: items }, 200, request, env);
      }
      if (path === '/api/website/site-settings' && method === 'GET') {
        const row = await db.prepare('SELECT * FROM web_site_settings WHERE id = 1').first();
        return json({ success: true, data: mergeEffectiveSiteSettings(formatSiteSettings(row)) }, 200, request, env);
      }

      // Public Contacts & Inquiries
      if (path === '/api/website/contacts' && method === 'POST') {
        const b = await readJson(request);
        if (!b.name || (!b.phone && !b.email) || !b.subject || !b.message) {
          return json({ success: false, message: 'Name, phone or email, subject, and message are required' }, 400, request, env);
        }
        const now = new Date().toISOString();
        const res = await db.prepare(
          'INSERT INTO web_website_contacts (name, email, phone, subject, message, status, createdAt) VALUES (?, ?, ?, ?, ?, ?, ?)',
        ).bind(String(b.name).trim(), String(b.email || '').trim(), String(b.phone || '').trim(), String(b.subject).trim(), String(b.message).trim(), 'pending', now).run();
        const row = await db.prepare('SELECT * FROM web_website_contacts WHERE id = ?').bind(res.meta.last_row_id).first();
        await logNotifAndActivity(db, 'contact', `New Contact: ${row.name}`, `${row.subject} — ${row.phone || row.email}`, 'contact', row.id);
        return json({ success: true, data: row }, 201, request, env);
      }

      if (path === '/api/website/inquiries' && method === 'POST') {
        const b = await readJson(request);
        if (!b.productName || !b.customerName || !b.customerPhone) {
          return json({ success: false, message: 'Product, name, and phone are required' }, 400, request, env);
        }
        const now = new Date().toISOString();
        const res = await db.prepare(
          'INSERT INTO web_website_inquiries (productName, qty, customerName, customerPhone, customerEmail, address, note, status, createdAt) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)',
        ).bind(String(b.productName).trim(), Math.max(1, Number(b.qty) || 1), String(b.customerName).trim(), String(b.customerPhone).trim(), String(b.customerEmail || '').trim(), String(b.address || '').trim(), String(b.note || '').trim(), 'pending', now).run();
        const row = await db.prepare('SELECT * FROM web_website_inquiries WHERE id = ?').bind(res.meta.last_row_id).first();
        await logNotifAndActivity(db, 'inquiry', `Quote Request: ${row.productName} ×${row.qty}`, `${row.customerName} (${row.customerPhone})`, 'inquiry', row.id);
        return json({ success: true, data: row }, 201, request, env);
      }

      // ── Public Inventory Catalog & Guest Checkout ───────────────────────────
      if (path === '/api/inventory/categories' && method === 'GET') {
        const res = await db.prepare('SELECT * FROM web_categories ORDER BY id ASC').all();
        return json({ success: true, count: res.results.length, data: res.results }, 200, request, env);
      }
      if (path === '/api/inventory/products' && method === 'GET') {
        const data = await listProducts(db, { category: url.searchParams.get('category'), q: url.searchParams.get('q') });
        return json({ success: true, count: data.length, data }, 200, request, env);
      }
      const prodReviewMatch = path.match(/^\/api\/inventory\/products\/(\d+)\/reviews$/);
      if (prodReviewMatch) {
        const pid = Number(prodReviewMatch[1]);
        if (method === 'GET') {
          const r = await db.prepare('SELECT * FROM web_product_reviews WHERE product_id = ? ORDER BY id DESC').bind(pid).all();
          return json({ success: true, count: r.results.length, data: r.results }, 200, request, env);
        }
        if (method === 'POST') {
          const b = await readJson(request);
          const rating = Math.min(5, Math.max(1, Number(b.rating) || 5));
          const now = new Date().toISOString();
          const res = await db.prepare('INSERT INTO web_product_reviews (product_id, author_name, rating, comment, created_at) VALUES (?, ?, ?, ?, ?)').bind(pid, String(b.author_name || b.authorName || 'Customer').trim(), rating, String(b.comment || '').trim(), now).run();
          const row = await db.prepare('SELECT * FROM web_product_reviews WHERE id = ?').bind(res.meta.last_row_id).first();
          return json({ success: true, data: row }, 201, request, env);
        }
      }
      const prodIdMatch = path.match(/^\/api\/inventory\/products\/(\d+)$/);
      if (prodIdMatch && method === 'GET') {
        const item = await getProductById(db, prodIdMatch[1]);
        if (!item) return json({ success: false, message: 'Product not found' }, 404, request, env);
        return json({ success: true, data: item }, 200, request, env);
      }

      if (path === '/api/inventory/orders/preview' && method === 'POST') {
        const b = await readJson(request);
        const orderType = b.order_type === 'purchase' ? 'purchase' : 'sale';
        const items = Array.isArray(b.items) ? b.items : [];
        const lines = [];
        const stockErrors = [];
        let subtotal = 0;
        for (const it of items) {
          const p = await db.prepare('SELECT * FROM web_products WHERE id = ?').bind(Number(it.product_id)).first();
          if (!p) { stockErrors.push({ product_id: it.product_id, reason: 'Product not found' }); continue; }
          const qty = Math.max(1, Math.floor(Number(it.quantity) || 1));
          const unitPrice = Number(p.price || 0);
          if (orderType === 'sale' && Number(p.stock) < qty) {
            stockErrors.push({ product_id: p.id, nameEn: p.nameEn, available: p.stock, requested: qty, reason: 'Insufficient stock' });
          }
          const lineTotal = unitPrice * qty;
          subtotal += lineTotal;
          lines.push({ product_id: p.id, nameEn: p.nameEn, nameNe: p.nameNe, unit: p.unit, quantity: qty, available: p.stock, price: unitPrice, line_total: lineTotal });
        }
        return json({ success: stockErrors.length === 0, data: { order_type: orderType, items: lines, subtotal, total: subtotal, stockErrors, canProceed: stockErrors.length === 0 } }, 200, request, env);
      }

      if (path === '/api/inventory/orders' && method === 'POST') {
        const authUser = await getAuthUser(request, env);
        const b = await readJson(request);
        const orderType = b.order_type === 'purchase' && authUser ? 'purchase' : 'sale';
        const items = Array.isArray(b.items) ? b.items : [];
        if (!items.length) return json({ success: false, message: 'No items provided' }, 400, request, env);
        const resolved = [];
        let total = 0;
        for (const it of items) {
          const p = await db.prepare('SELECT * FROM web_products WHERE id = ?').bind(Number(it.product_id)).first();
          if (!p) return json({ success: false, message: `Product #${it.product_id} not found` }, 400, request, env);
          const qty = Math.max(1, Math.floor(Number(it.quantity) || 1));
          if (orderType === 'sale' && Number(p.stock) < qty) {
            return json({ success: false, message: `Insufficient stock for ${p.nameEn} (${p.stock} left)` }, 400, request, env);
          }
          const unitPrice = Number(p.price || 0);
          const lineTotal = unitPrice * qty;
          total += lineTotal;
          resolved.push({ p, qty, unitPrice, lineTotal });
        }
        const now = new Date().toISOString();
        const status = authUser ? 'completed' : 'pending';
        const ordRes = await db.prepare(
          'INSERT INTO web_orders (order_type, status, customer_id, supplier_id, customer_name, customer_phone, customer_email, customer_address, notes, total, date) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
        ).bind(orderType, status, b.customer_id || null, b.supplier_id || null, String(b.customer_name || ''), String(b.customer_phone || ''), String(b.customer_email || ''), String(b.customer_address || ''), String(b.notes || ''), total, now).run();
        const orderId = ordRes.meta.last_row_id;
        const stmts = [];
        for (const r of resolved) {
          stmts.push(db.prepare('INSERT INTO web_order_items (order_id, product_id, product_name, unit, quantity, price, line_total) VALUES (?, ?, ?, ?, ?, ?, ?)').bind(orderId, r.p.id, r.p.nameEn, r.p.unit, r.qty, r.unitPrice, r.lineTotal));
          if (authUser) {
            const delta = orderType === 'sale' ? -r.qty : r.qty;
            stmts.push(db.prepare('UPDATE web_products SET stock = MAX(0, stock + ?) WHERE id = ?').bind(delta, r.p.id));
          }
        }
        await db.batch(stmts);
        await logNotifAndActivity(db, 'order', `${orderType === 'sale' ? 'Sale' : 'Purchase'} #ORD-${String(orderId).padStart(4, '0')}`, `${b.customer_name || 'Guest'} · Rs. ${total} (${status})`, 'order', orderId);
        const order = await db.prepare('SELECT * FROM web_orders WHERE id = ?').bind(orderId).first();
        return json({ success: true, message: status === 'pending' ? 'Order received and pending confirmation.' : 'Order completed.', data: { ...order, items: resolved.map((r) => ({ product_id: r.p.id, product_name: r.p.nameEn, quantity: r.qty, price: r.unitPrice, line_total: r.lineTotal })) } }, 201, request, env);
      }

      // ── Public Blog & SEO ───────────────────────────────────────────────────
      if (path === '/api/blog' && method === 'GET') {
        const all = url.searchParams.get('all') === '1' && (await getAuthUser(request, env));
        const res = await db.prepare(all ? 'SELECT * FROM web_blog_articles ORDER BY featured DESC, sort_order ASC, id DESC' : 'SELECT * FROM web_blog_articles WHERE published = 1 ORDER BY featured DESC, sort_order ASC, id DESC').all();
        const data = (res.results || []).map(formatArticle);
        return json({ success: true, count: data.length, data }, 200, request, env);
      }
      const blogSlugMatch = path.match(/^\/api\/blog\/([a-z0-9-]+)$/i);
      if (blogSlugMatch && method === 'GET') {
        const key = blogSlugMatch[1];
        const row = /^\d+$/.test(key)
          ? await db.prepare('SELECT * FROM web_blog_articles WHERE id = ?').bind(Number(key)).first()
          : await db.prepare('SELECT * FROM web_blog_articles WHERE slug = ?').bind(key.toLowerCase()).first();
        if (!row) return json({ success: false, message: 'Article not found' }, 404, request, env);
        return json({ success: true, data: formatArticle(row) }, 200, request, env);
      }
      if (path === '/api/seo' && method === 'GET') {
        const bundle = await buildSeoBundle(db, env);
        return json({ success: true, data: { settings: bundle.settings, keywords: bundle.keywords, keywordsText: bundle.keywordsText, jsonLd: bundle.jsonLd } }, 200, request, env);
      }
      if (path === '/api/seo/keywords' && method === 'GET') {
        const all = url.searchParams.get('all') === '1';
        const res = await db.prepare(all ? 'SELECT * FROM web_seo_keywords ORDER BY weight DESC, sort_order ASC, id ASC' : 'SELECT * FROM web_seo_keywords WHERE active = 1 ORDER BY weight DESC, sort_order ASC, id ASC').all();
        return json({ success: true, count: res.results.length, data: (res.results || []).map(formatSeoKeyword) }, 200, request, env);
      }

      // ── Protected Admin / Staff Routes ──────────────────────────────────────
      const user = await getAuthUser(request, env);
      if (!user) return json({ success: false, message: 'Not authorized' }, 401, request, env);

      // Contacts & Inquiries management
      if (path === '/api/website/contacts' && method === 'GET') {
        const r = await db.prepare('SELECT * FROM web_website_contacts ORDER BY id DESC').all();
        return json({ success: true, count: r.results.length, data: r.results }, 200, request, env);
      }
      const contactId = path.match(/^\/api\/website\/contacts\/(\d+)$/);
      if (contactId) {
        if (method === 'PATCH') {
          const { status } = await readJson(request);
          await db.prepare('UPDATE web_website_contacts SET status = ? WHERE id = ?').bind(String(status || 'pending'), Number(contactId[1])).run();
          const row = await db.prepare('SELECT * FROM web_website_contacts WHERE id = ?').bind(Number(contactId[1])).first();
          return json({ success: true, data: row }, 200, request, env);
        }
        if (method === 'DELETE') {
          await db.prepare('DELETE FROM web_website_contacts WHERE id = ?').bind(Number(contactId[1])).run();
          return json({ success: true, message: 'Deleted' }, 200, request, env);
        }
      }
      if (path === '/api/website/inquiries' && method === 'GET') {
        const r = await db.prepare('SELECT * FROM web_website_inquiries ORDER BY id DESC').all();
        return json({ success: true, count: r.results.length, data: r.results }, 200, request, env);
      }
      const inqId = path.match(/^\/api\/website\/inquiries\/(\d+)$/);
      if (inqId) {
        if (method === 'PATCH') {
          const { status } = await readJson(request);
          await db.prepare('UPDATE web_website_inquiries SET status = ? WHERE id = ?').bind(String(status || 'pending'), Number(inqId[1])).run();
          const row = await db.prepare('SELECT * FROM web_website_inquiries WHERE id = ?').bind(Number(inqId[1])).first();
          return json({ success: true, data: row }, 200, request, env);
        }
        if (method === 'DELETE') {
          await db.prepare('DELETE FROM web_website_inquiries WHERE id = ?').bind(Number(inqId[1])).run();
          return json({ success: true, message: 'Deleted' }, 200, request, env);
        }
      }

      // Site settings update
      if (path === '/api/website/site-settings' && (method === 'PATCH' || method === 'PUT')) {
        if (user.role !== 'admin') return json({ success: false, message: 'Admin access required' }, 403, request, env);
        const b = await readJson(request);
        const cur = mergeEffectiveSiteSettings(formatSiteSettings(await db.prepare('SELECT * FROM web_site_settings WHERE id = 1').first()));
        await db.prepare(`
          UPDATE web_site_settings SET site_name_en=?, site_name_ne=?, tagline_en=?, tagline_ne=?, logo_url=?,
            owner_name_en=?, owner_name_ne=?, owner_role_en=?, owner_role_ne=?, owner_image_url=?,
            owner_phone=?, owner_email=?, owner_summary_en=?, owner_summary_ne=?,
            owner_hometown_en=?, owner_hometown_ne=?, owner_handle=?, owner_website=?,
            owner_biography_json=?, owner_quotes_json=?, owner_mission_points_json=?, owner_kpis_json=?,
            updated_at=? WHERE id=1
        `).bind(
          b.siteNameEn ?? cur.siteNameEn ?? '', b.siteNameNe ?? cur.siteNameNe ?? '',
          b.taglineEn ?? cur.taglineEn ?? '', b.taglineNe ?? cur.taglineNe ?? '', b.logoUrl ?? cur.logoUrl ?? '',
          b.ownerNameEn ?? cur.ownerNameEn ?? '', b.ownerNameNe ?? cur.ownerNameNe ?? '',
          b.ownerRoleEn ?? cur.ownerRoleEn ?? '', b.ownerRoleNe ?? cur.ownerRoleNe ?? '', b.ownerImageUrl ?? cur.ownerImageUrl ?? '',
          b.ownerPhone ?? cur.ownerPhone ?? '', b.ownerEmail ?? cur.ownerEmail ?? '',
          b.ownerSummaryEn ?? cur.ownerSummaryEn ?? '', b.ownerSummaryNe ?? cur.ownerSummaryNe ?? '',
          b.ownerHometownEn ?? cur.ownerHometownEn ?? '', b.ownerHometownNe ?? cur.ownerHometownNe ?? '',
          b.ownerHandle ?? cur.ownerHandle ?? '', b.ownerWebsite ?? cur.ownerWebsite ?? '',
          JSON.stringify(Array.isArray(b.ownerBiography) ? b.ownerBiography : cur.ownerBiography),
          JSON.stringify(Array.isArray(b.ownerQuotes) ? b.ownerQuotes : cur.ownerQuotes),
          JSON.stringify(Array.isArray(b.ownerMissionPoints) ? b.ownerMissionPoints : cur.ownerMissionPoints),
          JSON.stringify(Array.isArray(b.ownerKpis) ? b.ownerKpis : cur.ownerKpis),
          new Date().toISOString(),
        ).run();
        return json({ success: true, data: mergeEffectiveSiteSettings(formatSiteSettings(await db.prepare('SELECT * FROM web_site_settings WHERE id = 1').first())) }, 200, request, env);
      }

      // Website CMS sections update (admin only)
      const sectionKeyMatch = path.match(/^\/api\/website\/sections\/([a-zA-Z]+)$/);
      if (sectionKeyMatch && (method === 'PUT' || method === 'PATCH')) {
        if (user.role !== 'admin') return json({ success: false, message: 'Admin access required' }, 403, request, env);
        const key = sectionKeyMatch[1];
        if (!ALLOWED_SECTION_KEYS.includes(key)) {
          return json({ success: false, message: `Unknown section: ${key}` }, 400, request, env);
        }
        const b = await readJson(request);
        const payload = b && Object.prototype.hasOwnProperty.call(b, 'value') ? b.value : b;
        const now = new Date().toISOString();
        await db.prepare(
          'INSERT INTO web_site_sections (key, value_json, updated_at) VALUES (?, ?, ?) ON CONFLICT(key) DO UPDATE SET value_json = excluded.value_json, updated_at = excluded.updated_at',
        ).bind(key, JSON.stringify(payload), now).run();
        return json({ success: true, key, data: payload }, 200, request, env);
      }

      // Team directory CRUD (admin only)
      if (path === '/api/website/team' && method === 'GET') {
        if (user.role !== 'admin') return json({ success: false, message: 'Admin access required' }, 403, request, env);
        const r = await db.prepare('SELECT * FROM web_team_members ORDER BY sort_order ASC, id ASC').all();
        return json({ success: true, count: r.results.length, data: r.results }, 200, request, env);
      }
      if (path === '/api/website/team' && method === 'POST') {
        if (user.role !== 'admin') return json({ success: false, message: 'Admin access required' }, 403, request, env);
        const b = await readJson(request);
        const maxRow = await db.prepare('SELECT COALESCE(MAX(sort_order), 0) AS m FROM web_team_members').first();
        const res = await db.prepare(
          'INSERT INTO web_team_members (name_en, name_ne, role_en, role_ne, dept_en, dept_ne, phone, email, sort_order, is_visible, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
        ).bind(
          String(b.name_en ?? b.nameEn ?? '').trim(),
          String(b.name_ne ?? b.nameNe ?? '').trim(),
          String(b.role_en ?? b.roleEn ?? '').trim(),
          String(b.role_ne ?? b.roleNe ?? '').trim(),
          String(b.dept_en ?? b.deptEn ?? '').trim(),
          String(b.dept_ne ?? b.deptNe ?? '').trim(),
          String(b.phone ?? '').trim(),
          String(b.email ?? '').trim(),
          Number(b.sort_order ?? b.sortOrder ?? (Number(maxRow?.m || 0) + 1)),
          b.is_visible === false || b.is_visible === 0 ? 0 : 1,
          new Date().toISOString(),
        ).run();
        const row = await db.prepare('SELECT * FROM web_team_members WHERE id = ?').bind(res.meta.last_row_id).first();
        return json({ success: true, data: row }, 201, request, env);
      }
      if (path === '/api/website/team/reorder' && (method === 'PATCH' || method === 'PUT')) {
        if (user.role !== 'admin') return json({ success: false, message: 'Admin access required' }, 403, request, env);
        const b = await readJson(request);
        const ids = Array.isArray(b.ids) ? b.ids : [];
        if (ids.length) {
          const stmts = ids.map((id, idx) => db.prepare('UPDATE web_team_members SET sort_order = ? WHERE id = ?').bind(idx + 1, Number(id)));
          await db.batch(stmts);
        }
        const r = await db.prepare('SELECT * FROM web_team_members ORDER BY sort_order ASC, id ASC').all();
        return json({ success: true, data: r.results }, 200, request, env);
      }
      const teamIdMatch = path.match(/^\/api\/website\/team\/(\d+)$/);
      if (teamIdMatch) {
        if (user.role !== 'admin') return json({ success: false, message: 'Admin access required' }, 403, request, env);
        const id = Number(teamIdMatch[1]);
        if (method === 'DELETE') {
          await db.prepare('DELETE FROM web_team_members WHERE id = ?').bind(id).run();
          return json({ success: true, message: 'Deleted' }, 200, request, env);
        }
        if (method === 'PATCH' || method === 'PUT') {
          const cur = await db.prepare('SELECT * FROM web_team_members WHERE id = ?').bind(id).first();
          if (!cur) return json({ success: false, message: 'Team member not found' }, 404, request, env);
          const b = await readJson(request);
          await db.prepare(
            'UPDATE web_team_members SET name_en=?, name_ne=?, role_en=?, role_ne=?, dept_en=?, dept_ne=?, phone=?, email=?, sort_order=?, is_visible=? WHERE id=?',
          ).bind(
            b.name_en ?? b.nameEn ?? cur.name_en,
            b.name_ne ?? b.nameNe ?? cur.name_ne,
            b.role_en ?? b.roleEn ?? cur.role_en,
            b.role_ne ?? b.roleNe ?? cur.role_ne,
            b.dept_en ?? b.deptEn ?? cur.dept_en,
            b.dept_ne ?? b.deptNe ?? cur.dept_ne,
            b.phone ?? cur.phone,
            b.email ?? cur.email,
            Number(b.sort_order ?? b.sortOrder ?? cur.sort_order),
            b.is_visible !== undefined ? (b.is_visible ? 1 : 0) : cur.is_visible,
            id,
          ).run();
          const row = await db.prepare('SELECT * FROM web_team_members WHERE id = ?').bind(id).first();
          return json({ success: true, data: row }, 200, request, env);
        }
      }

      // Inventory summary, suppliers, customers, orders
      if (path === '/api/inventory/summary' && method === 'GET') {
        const [prods, cats, sups, custs, ords] = await Promise.all([
          db.prepare('SELECT id, nameEn, unit, price, stock FROM web_products').all(),
          db.prepare('SELECT COUNT(*) AS c FROM web_categories').first(),
          db.prepare('SELECT COUNT(*) AS c FROM web_suppliers').first(),
          db.prepare('SELECT COUNT(*) AS c FROM web_customers').first(),
          db.prepare('SELECT id, order_type, status, total, customer_name, date FROM web_orders ORDER BY id DESC').all(),
        ]);
        let totalUnits = 0; let inventoryValue = 0; let lowStockCount = 0; let outOfStockCount = 0;
        const lowStockProducts = [];
        for (const p of prods.results || []) {
          const st = Number(p.stock || 0);
          totalUnits += st;
          inventoryValue += st * Number(p.price || 0);
          if (st === 0) { outOfStockCount += 1; lowStockProducts.push(p); }
          else if (st <= 50) { lowStockCount += 1; lowStockProducts.push(p); }
        }
        lowStockProducts.sort((a, b) => Number(a.stock || 0) - Number(b.stock || 0));
        let totalSales = 0; let totalPurchases = 0; let saleCount = 0; let purchaseCount = 0;
        for (const o of ords.results || []) {
          if (o.order_type === 'sale') { totalSales += Number(o.total || 0); saleCount += 1; }
          else { totalPurchases += Number(o.total || 0); purchaseCount += 1; }
        }
        const recentOrders = (ords.results || []).slice(0, 6);
        return json({
          success: true,
          data: {
            totalProducts: (prods.results || []).length,
            categoriesCount: Number(cats?.c || 0),
            suppliersCount: Number(sups?.c || 0),
            customersCount: Number(custs?.c || 0),
            totalUnits,
            inventoryValue,
            lowStockCount,
            outOfStockCount,
            totalSales,
            totalPurchases,
            saleCount,
            purchaseCount,
            lowStockProducts: lowStockProducts.slice(0, 8),
            recentOrders,
          },
        }, 200, request, env);
      }

      if (path === '/api/inventory/suppliers' && method === 'GET') {
        const r = await db.prepare('SELECT * FROM web_suppliers ORDER BY id DESC').all();
        return json({ success: true, data: r.results }, 200, request, env);
      }
      if (path === '/api/inventory/customers' && method === 'GET') {
        const r = await db.prepare('SELECT * FROM web_customers ORDER BY id DESC').all();
        return json({ success: true, data: r.results }, 200, request, env);
      }
      if (path === '/api/inventory/customers' && method === 'POST') {
        const b = await readJson(request);
        const res = await db.prepare('INSERT INTO web_customers (name, email, phone, address) VALUES (?, ?, ?, ?)').bind(String(b.name || ''), String(b.email || ''), String(b.phone || ''), String(b.address || '')).run();
        const row = await db.prepare('SELECT * FROM web_customers WHERE id = ?').bind(res.meta.last_row_id).first();
        return json({ success: true, data: row }, 201, request, env);
      }
      if (path === '/api/inventory/orders' && method === 'GET') {
        const ords = await db.prepare('SELECT * FROM web_orders ORDER BY id DESC').all();
        const itemsRes = await db.prepare('SELECT * FROM web_order_items').all();
        const byOrder = {};
        for (const it of itemsRes.results) {
          if (!byOrder[it.order_id]) byOrder[it.order_id] = [];
          byOrder[it.order_id].push(it);
        }
        return json({ success: true, data: ords.results.map((o) => ({ ...o, items: byOrder[o.id] || [] })) }, 200, request, env);
      }

      // Product update (PATCH/PUT)
      if (prodIdMatch && (method === 'PATCH' || method === 'PUT')) {
        const pid = Number(prodIdMatch[1]);
        const cur = await db.prepare('SELECT * FROM web_products WHERE id = ?').bind(pid).first();
        if (!cur) return json({ success: false, message: 'Product not found' }, 404, request, env);
        const b = await readJson(request);
        await db.prepare('UPDATE web_products SET price=?, stock=?, unit=?, nameEn=?, nameNe=?, descEn=?, descNe=?, img=?, updated_at=? WHERE id=?').bind(
          b.price !== undefined ? Number(b.price) : cur.price,
          b.stock !== undefined ? Math.max(0, Math.floor(Number(b.stock))) : cur.stock,
          b.unit ?? cur.unit, b.nameEn ?? cur.nameEn, b.nameNe ?? cur.nameNe,
          b.descEn ?? cur.descEn, b.descNe ?? cur.descNe, b.img ?? cur.img, new Date().toISOString(), pid,
        ).run();
        return json({ success: true, data: await getProductById(db, pid) }, 200, request, env);
      }

      // SEO Settings & Keywords CRUD
      if (path === '/api/seo/settings' && method === 'PUT') {
        const b = await readJson(request);
        await db.prepare(`
          UPDATE web_seo_settings SET site_title=?, meta_description=?, canonical_base_url=?, og_image=?,
            author_name=?, organization_name=?, location_text=?, geo_region=?, geo_placename=?,
            geo_lat=?, geo_lng=?, allow_ai_bots=?, ai_summary=?, updated_at=? WHERE id=1
        `).bind(
          String(b.siteTitle || ''), String(b.metaDescription || ''), String(b.canonicalBaseUrl || '').replace(/\/+$/, ''),
          String(b.ogImage || ''), String(b.authorName || ''), String(b.organizationName || ''),
          String(b.locationText || ''), String(b.geoRegion || 'NP-P6'), String(b.geoPlacename || ''),
          String(b.geoLat || ''), String(b.geoLng || ''), b.allowAiBots ? 1 : 0, String(b.aiSummary || ''), new Date().toISOString(),
        ).run();
        return json({ success: true, data: formatSeoSettings(await db.prepare('SELECT * FROM web_seo_settings WHERE id = 1').first()) }, 200, request, env);
      }
      if (path === '/api/seo/keywords' && method === 'POST') {
        const b = await readJson(request);
        const now = new Date().toISOString();
        const res = await db.prepare('INSERT INTO web_seo_keywords (keyword, lang, group_name, weight, active, sort_order, updated_at) VALUES (?, ?, ?, ?, 1, 999, ?)').bind(String(b.keyword || '').trim(), b.lang || 'both', b.groupName || 'brand', Number(b.weight) || 5, now).run();
        const row = await db.prepare('SELECT * FROM web_seo_keywords WHERE id = ?').bind(res.meta.last_row_id).first();
        return json({ success: true, data: formatSeoKeyword(row) }, 201, request, env);
      }
      if (path === '/api/seo/keywords/bulk' && method === 'POST') {
        const b = await readJson(request);
        const words = String(b.text || '').split(/[\n,;]+/).map((s) => s.trim()).filter(Boolean);
        const now = new Date().toISOString();
        let added = 0;
        for (const w of words) {
          const r = await db.prepare('INSERT OR IGNORE INTO web_seo_keywords (keyword, lang, group_name, weight, active, sort_order, updated_at) VALUES (?, ?, ?, ?, 1, 999, ?)').bind(w, b.lang || 'both', b.groupName || 'general', Number(b.weight) || 5, now).run();
          if (r.meta.changes > 0) added += 1;
        }
        const all = await db.prepare('SELECT * FROM web_seo_keywords ORDER BY weight DESC, sort_order ASC, id ASC').all();
        return json({ success: true, added, data: (all.results || []).map(formatSeoKeyword) }, 201, request, env);
      }
      const seoKwId = path.match(/^\/api\/seo\/keywords\/(\d+)$/);
      if (seoKwId) {
        if (method === 'PATCH') {
          const b = await readJson(request);
          await db.prepare('UPDATE web_seo_keywords SET active = ?, updated_at = ? WHERE id = ?').bind(b.active ? 1 : 0, new Date().toISOString(), Number(seoKwId[1])).run();
          const row = await db.prepare('SELECT * FROM web_seo_keywords WHERE id = ?').bind(Number(seoKwId[1])).first();
          return json({ success: true, data: formatSeoKeyword(row) }, 200, request, env);
        }
        if (method === 'DELETE') {
          await db.prepare('DELETE FROM web_seo_keywords WHERE id = ?').bind(Number(seoKwId[1])).run();
          return json({ success: true, message: 'Deleted' }, 200, request, env);
        }
      }

      // Blog CRUD
      if (path === '/api/blog' && method === 'POST') {
        const b = await readJson(request);
        const now = new Date().toISOString();
        const slug = String(b.slug || b.titleEn || `post-${Date.now()}`).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
        const res = await db.prepare(`
          INSERT INTO web_blog_articles (slug, cat, featured, studio_bg, date_label, read_time_ne, read_time_en, tag_ne, tag_en, title_ne, title_en, excerpt_ne, excerpt_en, caption_ne, caption_en, img, gallery_json, body_ne, body_en, published, sort_order, updated_at)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        `).bind(slug, b.cat || 'harvest', b.featured ? 1 : 0, b.studioBg ? 1 : 0, b.date || '', b.readTimeNe || '३ मिनेट पढाइ', b.readTimeEn || '3 min read', b.tagNe || '', b.tagEn || '', b.titleNe || '', b.titleEn || '', b.excerptNe || '', b.excerptEn || '', b.captionNe || '', b.captionEn || '', b.img || '/images/timur-fresh-branch.jpg', JSON.stringify(b.gallery || []), b.bodyNe || '', b.bodyEn || '', b.published === false ? 0 : 1, Number(b.sortOrder) || 10, now).run();
        const row = await db.prepare('SELECT * FROM web_blog_articles WHERE id = ?').bind(res.meta.last_row_id).first();
        return json({ success: true, data: formatArticle(row) }, 201, request, env);
      }
      if (blogSlugMatch && (method === 'PUT' || method === 'PATCH' || method === 'DELETE')) {
        const id = Number(blogSlugMatch[1]);
        if (method === 'DELETE') {
          await db.prepare('DELETE FROM web_blog_articles WHERE id = ?').bind(id).run();
          return json({ success: true, message: 'Deleted' }, 200, request, env);
        }
        const cur = await db.prepare('SELECT * FROM web_blog_articles WHERE id = ?').bind(id).first();
        if (!cur) return json({ success: false, message: 'Article not found' }, 404, request, env);
        const b = await readJson(request);
        await db.prepare(`
          UPDATE web_blog_articles SET title_ne=?, title_en=?, excerpt_ne=?, excerpt_en=?, body_ne=?, body_en=?, img=?, featured=?, published=?, sort_order=?, updated_at=? WHERE id=?
        `).bind(b.titleNe ?? cur.title_ne, b.titleEn ?? cur.title_en, b.excerptNe ?? cur.excerpt_ne, b.excerptEn ?? cur.excerpt_en, b.bodyNe ?? cur.body_ne, b.bodyEn ?? cur.body_en, b.img ?? cur.img, b.featured !== undefined ? (b.featured ? 1 : 0) : cur.featured, b.published !== undefined ? (b.published ? 1 : 0) : cur.published, b.sortOrder ?? cur.sort_order, new Date().toISOString(), id).run();
        return json({ success: true, data: formatArticle(await db.prepare('SELECT * FROM web_blog_articles WHERE id = ?').bind(id).first()) }, 200, request, env);
      }

      // CRM Reads
      if (path === '/api/crm/overview' && method === 'GET') {
        const [deals, notifs, acts] = await Promise.all([
          db.prepare('SELECT stage, value FROM web_crm_deals').all(),
          db.prepare('SELECT COUNT(*) AS c FROM web_crm_notifications WHERE is_read = 0').first(),
          db.prepare('SELECT * FROM web_crm_activities ORDER BY id DESC LIMIT 12').all(),
        ]);
        let openPipelineValue = 0; let wonValue = 0;
        for (const d of deals.results) {
          if (d.stage === 'won') wonValue += Number(d.value || 0);
          else if (d.stage !== 'lost') openPipelineValue += Number(d.value || 0);
        }
        return json({ success: true, data: { totalDeals: deals.results.length, openPipelineValue, wonValue, unreadNotifications: notifs.c, recentActivities: acts.results } }, 200, request, env);
      }
      if (path === '/api/crm/deals' && method === 'GET') {
        return json({ success: true, data: (await db.prepare('SELECT * FROM web_crm_deals ORDER BY id DESC').all()).results }, 200, request, env);
      }
      if (path === '/api/crm/tags' && method === 'GET') {
        return json({ success: true, data: (await db.prepare('SELECT * FROM web_crm_tags ORDER BY id ASC').all()).results, customerTagMap: {} }, 200, request, env);
      }
      if (path === '/api/crm/quick-replies' && method === 'GET') {
        return json({ success: true, data: (await db.prepare('SELECT * FROM web_crm_quick_replies ORDER BY id DESC').all()).results }, 200, request, env);
      }
      if (path === '/api/crm/notifications' && method === 'GET') {
        return json({ success: true, data: (await db.prepare('SELECT * FROM web_crm_notifications ORDER BY id DESC LIMIT 50').all()).results }, 200, request, env);
      }
      if (path === '/api/crm/conversations' && method === 'GET') {
        return json({ success: true, data: (await db.prepare('SELECT * FROM web_crm_conversations ORDER BY id DESC').all()).results }, 200, request, env);
      }
      if (path === '/api/crm/broadcasts' && method === 'GET') {
        return json({ success: true, data: (await db.prepare('SELECT * FROM web_crm_broadcasts ORDER BY id DESC').all()).results }, 200, request, env);
      }
      if (path === '/api/crm/automations' && method === 'GET') {
        return json({ success: true, data: (await db.prepare('SELECT * FROM web_crm_automations ORDER BY id DESC').all()).results }, 200, request, env);
      }
      if (path === '/api/crm/webhooks' && method === 'GET') {
        return json({ success: true, data: (await db.prepare('SELECT * FROM web_crm_webhooks ORDER BY id DESC').all()).results }, 200, request, env);
      }
      if (path === '/api/crm/templates' && method === 'GET') {
        return json({ success: true, data: (await db.prepare('SELECT * FROM web_wa_templates ORDER BY id DESC').all()).results }, 200, request, env);
      }
      if (path === '/api/crm/flows' && method === 'GET') {
        return json({ success: true, data: (await db.prepare('SELECT * FROM web_wa_flows ORDER BY id DESC').all()).results, queue: { pending: 0, completed: 0 } }, 200, request, env);
      }
      if (path === '/api/crm/external-status' && method === 'GET') {
        return json({ success: true, wacrm: { syncActive: false, defaultSuggestedUrl: 'https://crm.dhakaltradersandsuppliers.com.np' } }, 200, request, env);
      }

      if (path === '/api/website/upload-image' && method === 'POST') {
        return json({ success: false, message: 'Image uploads on Cloudflare require an R2 bucket binding (env.MEDIA) or external image URL.' }, 501, request, env);
      }

      return json({ success: false, message: `Route not found: ${method} ${path}` }, 404, request, env);
    } catch (err) {
      return json({ success: false, message: err?.message || 'Server error' }, 500, request, env);
    }
  },
};
