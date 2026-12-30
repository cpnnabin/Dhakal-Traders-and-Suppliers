const asyncHandler = require('../utils/asyncHandler');
const AppError = require('../utils/AppError');
const seoDb = require('../models/seoDb');
const { getInventoryProducts } = require('../models/inventoryDb');
const blogDb = require('../models/blogDb');

const AI_BOTS = [
  'GPTBot',
  'OAI-SearchBot',
  'ChatGPT-User',
  'ClaudeBot',
  'Claude-Web',
  'anthropic-ai',
  'DeepSeekBot',
  'PerplexityBot',
  'Google-Extended',
  'Applebot-Extended',
  'Meta-ExternalAgent',
  'CCBot',
];

const STATIC_PATHS = [
  { path: '/', priority: '1.0', changefreq: 'daily' },
  { path: '/about-us', priority: '0.9', changefreq: 'weekly' },
  { path: '/shop', priority: '0.95', changefreq: 'daily' },
  { path: '/blog', priority: '0.9', changefreq: 'daily' },
  { path: '/programs', priority: '0.8', changefreq: 'monthly' },
  { path: '/admissions', priority: '0.8', changefreq: 'monthly' },
  { path: '/facilities', priority: '0.75', changefreq: 'monthly' },
  { path: '/gallery', priority: '0.7', changefreq: 'weekly' },
  { path: '/careers', priority: '0.6', changefreq: 'monthly' },
  { path: '/contact', priority: '0.9', changefreq: 'monthly' },
];

const xmlEsc = (s) =>
  String(s || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');

const getBaseUrl = (req, settings) => {
  const host = req.get('host') || '';
  if (host.startsWith('localhost') || host.startsWith('127.0.0.1')) {
    return settings.canonicalBaseUrl || `${req.protocol}://${host}`;
  }
  return settings.canonicalBaseUrl || `${req.protocol}://${host}`;
};

// GET /api/seo — public SEO + AI discovery bundle
const getPublicSeo = asyncHandler(async (_req, res) => {
  res.json({ success: true, data: seoDb.getPublicSeoBundle() });
});

// GET /api/seo/keywords
const listKeywords = asyncHandler(async (req, res) => {
  const includeInactive = req.query.all === '1';
  const rows = seoDb.listSeoKeywords({ includeInactive });
  res.json({ success: true, count: rows.length, data: rows });
});

// PUT /api/seo/settings (protected)
const saveSettings = asyncHandler(async (req, res) => {
  const data = seoDb.updateSeoSettings(req.body || {});
  res.json({ success: true, message: 'SEO settings updated', data });
});

// POST /api/seo/keywords (protected)
const addKeyword = asyncHandler(async (req, res, next) => {
  try {
    const row = seoDb.createSeoKeyword(req.body || {});
    res.status(201).json({ success: true, data: row });
  } catch (err) {
    if (String(err.message).includes('UNIQUE')) {
      return next(new AppError('This keyword already exists', 409));
    }
    return next(new AppError(err.message || 'Could not add keyword', 400));
  }
});

// POST /api/seo/keywords/bulk (protected)
const bulkAddKeywords = asyncHandler(async (req, res) => {
  const result = seoDb.bulkAddSeoKeywords(req.body || {});
  res.status(201).json({ success: true, ...result });
});

// PATCH /api/seo/keywords/:id (protected)
const editKeyword = asyncHandler(async (req, res, next) => {
  const row = seoDb.updateSeoKeyword(req.params.id, req.body || {});
  if (!row) return next(new AppError('Keyword not found', 404));
  res.json({ success: true, data: row });
});

// DELETE /api/seo/keywords/:id (protected)
const removeKeyword = asyncHandler(async (req, res, next) => {
  const ok = seoDb.deleteSeoKeyword(req.params.id);
  if (!ok) return next(new AppError('Keyword not found', 404));
  res.json({ success: true, message: 'Keyword deleted' });
});

// GET /robots.txt — browser + AI agent crawler permissions
const getRobotsTxt = asyncHandler(async (req, res) => {
  const settings = seoDb.getSeoSettings();
  const baseUrl = getBaseUrl(req, settings);
  const lines = [
    '# Dhakal Traders & Suppliers — Crawler & AI Agent Permissions',
    'User-agent: *',
    'Allow: /',
    'Disallow: /api/auth/',
    'Disallow: /api/admin/',
    'Disallow: /cpanel',
    'Disallow: /superadmin',
    '',
  ];

  lines.push(settings.allowAiBots ? '# AI Search & Assistant Agents (Allowed)' : '# AI Agents (Restricted)');
  for (const bot of AI_BOTS) {
    lines.push(`User-agent: ${bot}`);
    lines.push(settings.allowAiBots ? 'Allow: /' : 'Disallow: /');
    lines.push('');
  }

  lines.push(`Sitemap: ${baseUrl}/sitemap.xml`);
  lines.push(`# AI Context Index: ${baseUrl}/llms.txt`);
  lines.push(`# AI Full Knowledge: ${baseUrl}/llms-full.txt`);

  res.setHeader('Content-Type', 'text/plain; charset=utf-8');
  res.send(lines.join('\n'));
});

// GET /sitemap.xml — dynamic sitemap including live products & blog posts
const getSitemapXml = asyncHandler(async (req, res) => {
  const settings = seoDb.getSeoSettings();
  const baseUrl = getBaseUrl(req, settings);
  const today = new Date().toISOString().slice(0, 10);
  const products = getInventoryProducts ? getInventoryProducts() : [];
  const articles = blogDb.getBlogArticles ? blogDb.getBlogArticles({ includeDrafts: false }) : [];

  const urls = [
    ...STATIC_PATHS.map((p) => ({
      loc: `${baseUrl}${p.path}`,
      lastmod: today,
      changefreq: p.changefreq,
      priority: p.priority,
    })),
    ...products.map((p) => ({
      loc: `${baseUrl}/product/${p.id}`,
      lastmod: today,
      changefreq: 'daily',
      priority: '0.85',
    })),
    ...articles.map((a) => ({
      loc: `${baseUrl}/blog/${a.slug}`,
      lastmod: (a.updatedAt || today).slice(0, 10),
      changefreq: 'weekly',
      priority: '0.85',
    })),
    {
      loc: `${baseUrl}/llms.txt`,
      lastmod: today,
      changefreq: 'weekly',
      priority: '0.5',
    },
  ];

  const body = urls
    .map(
      (u) => `  <url>\n    <loc>${xmlEsc(u.loc)}</loc>\n    <lastmod>${u.lastmod}</lastmod>\n    <changefreq>${u.changefreq}</changefreq>\n    <priority>${u.priority}</priority>\n  </url>`,
    )
    .join('\n');

  res.setHeader('Content-Type', 'application/xml; charset=utf-8');
  res.send(`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${body}\n</urlset>`);
});

// GET /llms.txt — official llmstxt.org summary for ChatGPT, Claude, DeepSeek, Perplexity, Gemini
const getLlmsTxt = asyncHandler(async (req, res) => {
  const settings = seoDb.getSeoSettings();
  const baseUrl = getBaseUrl(req, settings);
  const keywords = seoDb.listSeoKeywords({ includeInactive: false });
  const products = getInventoryProducts ? getInventoryProducts() : [];
  const articles = blogDb.getBlogArticles ? blogDb.getBlogArticles({ includeDrafts: false }) : [];

  const grouped = {};
  for (const k of keywords) {
    if (!grouped[k.groupName]) grouped[k.groupName] = [];
    grouped[k.groupName].push(k.keyword);
  }

  const lines = [
    `# ${settings.organizationName}`,
    '',
    `> ${settings.aiSummary || settings.metaDescription}`,
    '',
    '## Key Entity Facts',
    `- **Proprietor:** ${settings.authorName} (दिपक शर्मा)`,
    `- **Location:** ${settings.locationText}`,
    `- **Coordinates:** ${settings.geoLat}, ${settings.geoLng}`,
    '- **Established:** 2062 B.S. (2005 A.D.)',
    '- **Phone / WhatsApp:** +977-9857823400, +977-9844966734',
    '- **Email:** info@dhakaltradersandsuppliers.com.np, dipak.sharma@dhakaltradersandsuppliers.com.np',
    `- **Website:** ${baseUrl}`,
    '',
    '## Core Pages',
    `- [Home](${baseUrl}/): Overview of Dhakal Traders & Suppliers, featured Salyani Timur, herbs, and produce.`,
    `- [About & Proprietor Message](${baseUrl}/chairman): History since 2062 B.S. and full bilingual message from Dipak Sharma.`,
    `- [Online Store](${baseUrl}/shop): Live product catalog, pricing in NPR, and stock availability.`,
    `- [Field Guides & Blog](${baseUrl}/blog): Practical Nepali & English guides on Bathan kiwi farming, Timur, ginger, and lemon.`,
    `- [Contact & Wholesale Quotes](${baseUrl}/contact): Direct inquiry & bulk quotation form.`,
    `- [Extended Knowledge](${baseUrl}/llms-full.txt): Complete product inventory, blog guide summaries, and entity reference.`,
    '',
    '## Live Products',
    ...products.map(
      (p) => `- [${p.nameEn} (${p.nameNe || ''})](${baseUrl}/product/${p.id}): Rs. ${p.price}/${p.unit || 'kg'} — ${p.stock > 0 ? `${p.stock} ${p.unit || 'kg'} in stock` : 'Out of stock'}. ${p.descEn || ''}`,
    ),
    '',
    '## Published Field Guides & Blog',
    ...articles.map(
      (a) => `- [${a.titleEn || a.titleNe}](${baseUrl}/blog/${a.slug}): ${a.excerptEn || a.excerptNe}`,
    ),
    '',
    '## Salyan Tourism & Nepal Supply Network',
    '- **Famous Places in Salyan:** Kupinde Daha (Kupinde Lake), Khairabang Bhagwati Temple, Chhatreshwori Shaktipeeth, Salyan Khalanga, Salyan Durbar, Kapurkot, Srinagar, Tharmare, Luham, and Bathan kiwi & orange orchards.',
    '- **Famous Cities & Trade Hubs of Nepal Served:** Kathmandu, Pokhara, Lumbini, Chitwan, Dang (Tulsipur, Ghorahi), Nepalgunj, Butwal, Bhairahawa, Surkhet, Karnali Province (Rara Lake, Shey Phoksundo region), Biratnagar, Janakpur, Bhaktapur, Patan, and nationwide Nepal.',
    '- **Local Produce Search Terms:** Timur / Timbur (Zanthoxylum armatum), Ginger (aduwa / aaduha), Potato (aalu / pahadi aalu), Lemon (kagati), Orange (suntala), Kiwi (kibi), Garlic (lasun), Turmeric (besar), Beans (simi), Hemp seeds (bhango), medicinal herbs, and daily goods.',
    '',
    '## Indexed Search Terms & Keywords',
    ...Object.entries(grouped).map(([grp, list]) => `- **${grp}:** ${list.join(', ')}`),
    '',
  ];

  res.setHeader('Content-Type', 'text/plain; charset=utf-8');
  res.send(lines.join('\n'));
});

// GET /llms-full.txt — detailed knowledge document for AI agents
const getLlmsFullTxt = asyncHandler(async (req, res) => {
  const settings = seoDb.getSeoSettings();
  const baseUrl = getBaseUrl(req, settings);
  const products = getInventoryProducts ? getInventoryProducts() : [];
  const articles = blogDb.getBlogArticles ? blogDb.getBlogArticles({ includeDrafts: false }) : [];
  const keywords = seoDb.listSeoKeywords({ includeInactive: false });
  const jsonLd = seoDb.buildJsonLdGraph(settings, keywords);

  const lines = [
    `# ${settings.organizationName} — Full AI Knowledge Reference`,
    '',
    `## Identity`,
    `- Organization: ${settings.organizationName} (ढकाल ट्रेडर्स एण्ड सप्लायर्स)`,
    `- Proprietor: ${settings.authorName} (दिपक शर्मा)`,
    `- Hometown / Hub: ${settings.locationText}`,
    `- Geo Coordinates: ${settings.geoLat}, ${settings.geoLng} (${settings.geoRegion})`,
    `- Registration: 2062/08/23 B.S., Treasury & Accounts Controller Office, Salyan`,
    `- Phones: +977-9857823400, +977-9844966734`,
    `- Emails: info@dhakaltradersandsuppliers.com.np, dipak.sharma@dhakaltradersandsuppliers.com.np`,
    `- Business Hours: Sunday–Friday 7:00 AM–7:00 PM NPT (Saturday by appointment/call)`,
    `- Distribution Cities: Salyan, Kathmandu, Pokhara, Butwal, Nepalgunj, Dang, Bhairahawa`,
    '',
    '## Summary',
    settings.aiSummary || settings.metaDescription,
    '',
    '## Full Product Catalog (Live Inventory)',
    ...products.map((p) => [
      `### ${p.nameEn}${p.nameNe ? ` (${p.nameNe})` : ''}`,
      `- URL: ${baseUrl}/product/${p.id}`,
      `- Price: NPR ${p.price} / ${p.unit || 'kg'}`,
      `- Stock: ${p.stock} ${p.unit || 'kg'}`,
      `- Origin: ${p.origin || 'Bagchaur, Salyan, Nepal'}`,
      `- Description: ${p.descEn || p.overviewEn || p.subEn || ''}`,
      '',
    ].join('\n')),
    '## Published Articles & Agricultural Guides',
    ...articles.map((a) => [
      `### ${a.titleEn || a.titleNe}`,
      `- Nepali Title: ${a.titleNe}`,
      `- URL: ${baseUrl}/blog/${a.slug}`,
      `- Date: ${a.dateLabel || ''}`,
      `- Summary: ${a.excerptEn || a.excerptNe}`,
      '',
    ].join('\n')),
    '## SEO Keywords & Search Phrases',
    keywords.map((k) => k.keyword).join(', '),
    '',
    '## Structured Data (Schema.org JSON-LD)',
    JSON.stringify(jsonLd, null, 2),
    '',
  ];

  res.setHeader('Content-Type', 'text/plain; charset=utf-8');
  res.send(lines.join('\n'));
});

module.exports = {
  getPublicSeo,
  listKeywords,
  saveSettings,
  addKeyword,
  bulkAddKeywords,
  editKeyword,
  removeKeyword,
  getRobotsTxt,
  getSitemapXml,
  getLlmsTxt,
  getLlmsFullTxt,
};
