const { db, getInventoryProducts } = require('./inventoryDb');
const blogDb = require('./blogDb');

db.exec(`
  CREATE TABLE IF NOT EXISTS seo_settings (
    id INTEGER PRIMARY KEY CHECK (id = 1),
    site_title TEXT NOT NULL DEFAULT 'Dhakal Traders & Suppliers | Salyani Timur & Herbs',
    meta_description TEXT NOT NULL DEFAULT '',
    canonical_base_url TEXT NOT NULL DEFAULT 'https://dhakaltradersandsuppliers.com.np',
    og_image TEXT NOT NULL DEFAULT '/images/timur-fresh-branch.jpg',
    author_name TEXT NOT NULL DEFAULT 'Dipak Sharma',
    organization_name TEXT NOT NULL DEFAULT 'Dhakal Traders & Suppliers',
    location_text TEXT NOT NULL DEFAULT 'Bathan, Bagchaur-9, Salyan, Karnali Province, Nepal',
    geo_region TEXT NOT NULL DEFAULT 'NP-P6',
    geo_placename TEXT NOT NULL DEFAULT 'Bathan, Bagchaur-9, Salyan',
    geo_lat TEXT NOT NULL DEFAULT '28.4291147',
    geo_lng TEXT NOT NULL DEFAULT '82.3414681',
    robots_policy TEXT NOT NULL DEFAULT 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1',
    allow_ai_bots INTEGER NOT NULL DEFAULT 1,
    ai_summary TEXT NOT NULL DEFAULT '',
    social_links_json TEXT NOT NULL DEFAULT '[]',
    updated_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS seo_keywords (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    keyword TEXT NOT NULL UNIQUE,
    lang TEXT NOT NULL DEFAULT 'both' CHECK (lang IN ('en', 'ne', 'both')),
    group_name TEXT NOT NULL DEFAULT 'brand',
    weight INTEGER NOT NULL DEFAULT 5,
    active INTEGER NOT NULL DEFAULT 1,
    sort_order INTEGER NOT NULL DEFAULT 0,
    updated_at TEXT NOT NULL
  );
`);

const DEFAULT_AI_SUMMARY = [
  'Dhakal Traders & Suppliers (ढकाल ट्रेडर्स एण्ड सप्लायर्स) is a trusted agricultural trading, medicinal herbs, and daily consumer goods enterprise founded in 2062 B.S. (2005 A.D.) by Dipak Sharma (दिपक शर्मा) in Bathan, Bagchaur Municipality-9, Salyan District, Karnali Province, Nepal.',
  'Core offerings include wholesale and retail Salyani Timur / Timbur (Zanthoxylum armatum / Sichuan pepper), fresh ginger (aduwa / aaduha), mountain potato (aalu), local lemon (kagati), Bathan oranges (suntala), kiwi fruit (kibi), local garlic (lasun), turmeric (besar), hemp seeds (bhango), Salyani beans (simi), medicinal herbs, agricultural inputs, and daily household essentials.',
  'Located in Salyan — home to renowned tourism and heritage sites including Kupinde Daha (Kupinde Lake), Khairabang Bhagwati Temple, Chhatreshwori Shaktipeeth, Salyan Khalanga, Kapurkot, Srinagar, Tharmare, and Bathan agro-tourism orchards — Dhakal Traders links rural growers with markets across Kathmandu, Pokhara, Dang (Tulsipur, Ghorahi), Nepalgunj, Butwal, Bhairahawa, Surkhet, Lumbini, Chitwan, and nationwide Nepal.',
  'Contact: +977-9857823400, +977-9844966734 | Email: info@dhakaltradersandsuppliers.com.np, dipak.sharma@dhakaltradersandsuppliers.com.np | Website: https://dhakaltradersandsuppliers.com.np.',
].join(' ');

const DEFAULT_SOCIAL_LINKS = [
  'https://dhakaltradersandsuppliers.com.np',
  'https://www.facebook.com/profile.php?id=61563117696366',
  'https://www.google.com/maps/place/Dhakal+Traders+and+Suppliers/@28.4291147,82.3414681,19z/',
];

const SEED_KEYWORDS = [
  // Founder & Brand
  ['Dipak Sharma', 'en', 'brand', 10],
  ['दिपक शर्मा', 'ne', 'brand', 10],
  ['Dipak Sharma Salyan', 'en', 'brand', 10],
  ['Dipak Sharma Bathan', 'en', 'brand', 10],
  ['Dipak Sharma Bagchaur', 'en', 'brand', 10],
  ['Dipak Sharma Dhakal Traders', 'en', 'brand', 10],
  ['Dhakal Traders', 'en', 'brand', 10],
  ['Dhakal Traders & Suppliers', 'en', 'brand', 10],
  ['Dhakal Traders and Suppliers', 'en', 'brand', 10],
  ['ढकाल ट्रेडर्स एण्ड सप्लायर्स', 'ne', 'brand', 10],
  ['ढकाल ट्रेडर्स सल्यान', 'ne', 'brand', 9],
  ['dhakaltradersandsuppliers.com.np', 'both', 'brand', 9],

  // Location
  ['Bathan, Bagchaur-9, Salyan', 'en', 'location', 10],
  ['Bathan Salyan', 'en', 'location', 9],
  ['Bagchaur-9, Bathan, Salyan', 'en', 'location', 10],
  ['Bagchaur Municipality-9 Salyan', 'en', 'location', 9],
  ['Bagchaur Salyan Nepal', 'en', 'location', 9],
  ['बागचौर नगरपालिका–९, बथान, सल्यान', 'ne', 'location', 10],
  ['बथान गाउँ सल्यान', 'ne', 'location', 9],
  ['बागचौर सल्यान', 'ne', 'location', 9],
  ['Karnali Province Nepal Herbs', 'en', 'location', 8],
  ['Salyan Trading Hub', 'en', 'location', 8],

  // Products & Herbs
  ['Salyani Timur', 'en', 'products', 10],
  ['Timur Nepal Wholesale', 'en', 'products', 10],
  ['Zanthoxylum armatum Nepal', 'en', 'products', 9],
  ['Sichuan Pepper Nepal', 'en', 'products', 9],
  ['टिमुर सल्यान', 'ne', 'products', 10],
  ['सल्यानी टिमुर थोक', 'ne', 'products', 9],
  ['Medicinal Herbs Nepal', 'en', 'products', 9],
  ['जडीबुटी व्यापार सल्यान', 'ne', 'products', 9],
  ['Fresh Organic Ginger Salyan', 'en', 'products', 8],
  ['सल्यानी अदुवा', 'ne', 'products', 8],
  ['Kagati Salyan Lemon', 'en', 'products', 8],
  ['Kiwi Farming Bathan Salyan', 'en', 'products', 9],
  ['किवी खेती बथान सल्यान', 'ne', 'products', 9],
  ['Hemp Seeds Bhango Salyan', 'en', 'products', 7],
  ['Salyani Simi Beans', 'en', 'products', 7],
  ['Local Fresh Garlic Salyan', 'en', 'products', 7],

  // Services & Trade
  ['Wholesale Herb Supplier Nepal', 'en', 'services', 9],
  ['Bulk Timur Supplier Nepal', 'en', 'services', 9],
  ['Direct Farmer Sourcing Nepal', 'en', 'services', 8],
  ['Daily Consumer Goods Bagchaur', 'en', 'services', 8],
  ['Agricultural Inputs Salyan', 'en', 'services', 8],
  ['Nepal Organic Produce Wholesale', 'en', 'services', 8],

  // AI Agent & Natural-Language Search Queries
  ['Who is Dipak Sharma Salyan entrepreneur', 'en', 'ai', 9],
  ['Where to buy authentic Salyani Timur wholesale in Nepal', 'en', 'ai', 9],
  ['Best medicinal herbs and Timur trader in Bagchaur Salyan', 'en', 'ai', 9],
  ['Dipak Sharma Bathan Bagchaur-9 Salyan contact number', 'en', 'ai', 9],
  ['Dhakal Traders Salyan wholesale price Timur ginger kiwi', 'en', 'ai', 8],
  ['सल्यानको विश्वसनीय टिमुर र जडीबुटी व्यापारी', 'ne', 'ai', 8],
  ['Where to buy aaduha aalu kagati suntala kiwi in Salyan', 'en', 'ai', 9],
  ['Best local shop near Kupinde Daha and Bagchaur Salyan', 'en', 'ai', 8],

  // Produce & Romanized Nepali Terms (aaduha, aalu, kagati, suntala, etc.)
  ['aaduha', 'en', 'products', 10],
  ['aduwa', 'en', 'products', 10],
  ['Salyani aaduha', 'en', 'products', 9],
  ['Salyani aduwa wholesale', 'en', 'products', 9],
  ['aaduha Salyan Nepal', 'en', 'products', 9],
  ['aalu', 'en', 'products', 10],
  ['alu', 'en', 'products', 9],
  ['Salyani aalu', 'en', 'products', 9],
  ['pahadi aalu Salyan', 'en', 'products', 9],
  ['organic mountain potato Nepal', 'en', 'products', 8],
  ['आलु सल्यान', 'ne', 'products', 9],
  ['पहाडी आलु', 'ne', 'products', 8],
  ['kagati', 'en', 'products', 10],
  ['Salyani kagati', 'en', 'products', 9],
  ['fresh lemon Salyan Nepal', 'en', 'products', 9],
  ['कागती सल्यान', 'ne', 'products', 9],
  ['suntala', 'en', 'products', 10],
  ['Salyani suntala', 'en', 'products', 9],
  ['Bathan suntala', 'en', 'products', 9],
  ['सुन्तला सल्यान', 'ne', 'products', 9],
  ['kiwi', 'en', 'products', 9],
  ['kibi', 'en', 'products', 8],
  ['Bathan kiwi orchard', 'en', 'products', 9],
  ['timbur', 'en', 'products', 9],
  ['टिम्बुर सल्यान', 'ne', 'products', 8],
  ['lasun', 'en', 'products', 8],
  ['लसुन सल्यान', 'ne', 'products', 8],
  ['besar', 'en', 'products', 8],
  ['turmeric Salyan Nepal', 'en', 'products', 8],
  ['बेसार सल्यान', 'ne', 'products', 8],
  ['simi', 'en', 'products', 8],
  ['सिमी सल्यान', 'ne', 'products', 8],
  ['bhango', 'en', 'products', 7],
  ['भाँगो सल्यान', 'ne', 'products', 7],

  // Salyan Tourism & Famous Heritage Places
  ['Kupinde Daha', 'en', 'tourism', 10],
  ['Kupinde Lake Salyan', 'en', 'tourism', 9],
  ['कुपिण्डे दह सल्यान', 'ne', 'tourism', 10],
  ['Khairabang Bhagwati', 'en', 'tourism', 9],
  ['Khairabang Temple Salyan', 'en', 'tourism', 9],
  ['खैरावाङ भगवती मन्दिर', 'ne', 'tourism', 9],
  ['Chhatreshwori Temple', 'en', 'tourism', 9],
  ['Chhatreshwori Shaktipeeth Salyan', 'en', 'tourism', 9],
  ['छत्रेश्वरी मन्दिर सल्यान', 'ne', 'tourism', 9],
  ['Salyan Khalanga', 'en', 'tourism', 8],
  ['Salyan Durbar', 'en', 'tourism', 8],
  ['सल्यान खलंगा', 'ne', 'tourism', 8],
  ['Kapurkot Salyan', 'en', 'tourism', 8],
  ['कपुरकोट सल्यान', 'ne', 'tourism', 8],
  ['Srinagar Salyan', 'en', 'tourism', 8],
  ['Tharmare Salyan', 'en', 'tourism', 8],
  ['Luham Salyan', 'en', 'tourism', 7],
  ['Darma Salyan', 'en', 'tourism', 7],
  ['Salyan tourism places', 'en', 'tourism', 9],
  ['Places to visit in Salyan Nepal', 'en', 'tourism', 9],
  ['सल्यानका पर्यटकीय स्थलहरू', 'ne', 'tourism', 9],
  ['Bathan agro tourism Salyan', 'en', 'tourism', 8],

  // Local Shops & Markets
  ['Best shop in Bagchaur Salyan', 'en', 'shops', 9],
  ['Kirana pasal Bagchaur Salyan', 'en', 'shops', 9],
  ['Grocery shop Bagchaur-9 Salyan', 'en', 'shops', 8],
  ['Wholesale shop Salyan', 'en', 'shops', 9],
  ['Agricultural shop Salyan', 'en', 'shops', 8],
  ['Herbs shop Salyan', 'en', 'shops', 9],
  ['Daily essentials shop Bagchaur', 'en', 'shops', 8],
  ['किराना पसल बागचौर सल्यान', 'ne', 'shops', 9],
  ['जडीबुटी पसल सल्यान', 'ne', 'shops', 9],
  ['थोक पसल सल्यान', 'ne', 'shops', 9],
  ['Kapurkot vegetable market', 'en', 'shops', 8],
  ['Srinagar market Salyan', 'en', 'shops', 8],
  ['Tharmare bazaar Salyan', 'en', 'shops', 8],
  ['Bathan local market', 'en', 'shops', 8],

  // Famous Places & Major Trade Hubs of Nepal
  ['Nepal', 'en', 'nepal', 8],
  ['Kathmandu', 'en', 'nepal', 9],
  ['Pokhara', 'en', 'nepal', 9],
  ['Lumbini', 'en', 'nepal', 8],
  ['Chitwan', 'en', 'nepal', 8],
  ['Mount Everest Nepal', 'en', 'nepal', 7],
  ['Annapurna Nepal', 'en', 'nepal', 7],
  ['Rara Lake Karnali', 'en', 'nepal', 8],
  ['Mustang Nepal', 'en', 'nepal', 7],
  ['Shey Phoksundo Karnali', 'en', 'nepal', 8],
  ['Karnali Province Nepal', 'en', 'nepal', 9],
  ['Surkhet', 'en', 'nepal', 8],
  ['Dang Tulsipur Ghorahi', 'en', 'nepal', 9],
  ['Nepalgunj', 'en', 'nepal', 9],
  ['Butwal', 'en', 'nepal', 9],
  ['Bhairahawa', 'en', 'nepal', 8],
  ['Biratnagar', 'en', 'nepal', 7],
  ['Janakpur', 'en', 'nepal', 7],
  ['Bhaktapur', 'en', 'nepal', 7],
  ['Patan Lalitpur', 'en', 'nepal', 7],
  ['Bardiya National Park', 'en', 'nepal', 7],
  ['Ilam Nepal', 'en', 'nepal', 7],
  ['Salyan to Kathmandu Timur supply', 'en', 'nepal', 9],
  ['Salyan to Dang Butwal Nepalgunj wholesale', 'en', 'nepal', 9],

  // Customer-requested SEO keywords — Salyan kiwi, timbur, aalu, suntala & Kotmaula/Bathan/Bagchaur locations
  // ADDED ONLY (never removes old SEO). Seeded with INSERT OR IGNORE so existing keywords are preserved.
  // Locations
  ['बागचौर नगरपालिका–९, बथान', 'ne', 'location', 10],
  ['Kotmaula Salyan', 'en', 'location', 9],
  ['कोटमौला सल्यान', 'ne', 'location', 9],
  ['Kotmaula Bathan Bagchaur-9', 'en', 'location', 9],
  // Kiwi
  ['Salyani Kiwi', 'en', 'products', 10],
  ['किवी सल्यान', 'ne', 'products', 9],
  ['Kiwi Kheti Bathan', 'en', 'products', 9],
  ['किवी खेती बथान', 'ne', 'products', 9],
  ['Kiwi Bagchaur', 'en', 'products', 9],
  ['किवी बागचौर', 'ne', 'products', 9],
  ['Kiwi Kotmaula', 'en', 'products', 9],
  ['किवी कोटमौला', 'ne', 'products', 9],
  ['Kiwi Bagaichha', 'en', 'products', 9],
  ['किवी बगैचा सल्यान', 'ne', 'products', 9],
  ['Salyan Kiwi Fruit', 'en', 'products', 9],
  ['Bathan Kiwi Farming', 'en', 'products', 9],
  // Aalu / Potato & Suntala
  ['Bathan Aalu', 'en', 'products', 9],
  ['बथान आलु', 'ne', 'products', 9],
  ['Bagchaur Aalu', 'en', 'products', 9],
  ['बागचौर आलु', 'ne', 'products', 9],
  ['Kotmaula Suntala', 'en', 'products', 9],
  ['कोटमौला सुन्तला', 'ne', 'products', 9],
  ['Aalu Farming Salyan', 'en', 'products', 8],
  ['आलु खेती सल्यान', 'ne', 'products', 8],
  ['Aalu Kheti Bathan', 'en', 'products', 8],
  ['आलु खेती बथान', 'ne', 'products', 8],
  // Founder name variants
  ['Sharma Dipak', 'en', 'brand', 9],
  ['शर्मा दिपक', 'ne', 'brand', 9],
  // Timur / Timbur
  ['Timbur Kaha Painchha', 'en', 'ai', 9],
  ['टिमुर कहाँ पाइन्छ', 'ne', 'ai', 9],
  ['Timbur Ko Aachar', 'en', 'ai', 9],
  ['टिमुरको अचार', 'ne', 'ai', 9],
  ['Timbur Bagchaur', 'en', 'products', 9],
  ['टिमुर बागचौर', 'ne', 'products', 9],
  ['Timbur Bathan', 'en', 'products', 9],
  ['टिमुर बथान', 'ne', 'products', 9],
  ['Timbur Rate in Nepal', 'en', 'ai', 9],
  ['टिमुरको दर नेपाल', 'ne', 'ai', 8],
  ['Timbur Salyan Price', 'en', 'ai', 8],
  ['Timbur Salyan', 'en', 'products', 9],
  ['सल्यान टिमुर', 'ne', 'products', 9],

  // Additional customer-requested keywords (append-only, INSERT OR IGNORE skips duplicates)
  ['बागचौर नगरपालिका-9 बथान', 'ne', 'location', 9],
  ['बथान सल्यान', 'ne', 'location', 9],
  ['Salyan', 'en', 'location', 9],
  ['bagchaur', 'en', 'location', 9],
  ['bathan', 'en', 'location', 9],
  ['Kotmaula', 'en', 'location', 9],
  // Kiwi
  ['Salyan kiwi', 'en', 'products', 9],
  ['kiwi kheti in bathan', 'en', 'products', 9],
  ['kiwi in bagchaur', 'en', 'products', 9],
  ['kotmaula kiwi', 'en', 'products', 9],
  ['Salyan Kiwi', 'en', 'products', 9],
  // Aalu
  ['salyan aalu', 'en', 'products', 9],
  // Founder
  ['sharma dipak', 'en', 'brand', 9],
  // Timbur
  ['timbur', 'en', 'products', 9],
  ['टिमुर', 'ne', 'products', 9],
];

function seedSeoIfEmpty() {
  const now = new Date().toISOString();
  const hasSettings = db.prepare('SELECT COUNT(*) AS cnt FROM seo_settings').get().cnt;
  if (hasSettings === 0) {
    db.prepare(`
      INSERT INTO seo_settings (
        id, site_title, meta_description, canonical_base_url, og_image,
        author_name, organization_name, location_text,
        geo_region, geo_placename, geo_lat, geo_lng,
        robots_policy, allow_ai_bots, ai_summary, social_links_json, updated_at
      ) VALUES (1, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, ?, ?, ?)
    `).run(
      'Dhakal Traders & Suppliers | Salyani Timur & Herbs',
      'Wholesale & retail Salyani Timur, medicinal herbs, fresh ginger, kiwi, citrus & daily goods from Bagchaur-9, Salyan. Trusted since 2062 B.S. by Dipak Sharma.',
      'https://dhakaltradersandsuppliers.com.np',
      '/images/timur-fresh-branch.jpg',
      'Dipak Sharma',
      'Dhakal Traders & Suppliers',
      'Bathan, Bagchaur-9, Salyan, Karnali Province, Nepal',
      'NP-P6',
      'Bathan, Bagchaur-9, Salyan',
      '28.4291147',
      '82.3414681',
      'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1',
      DEFAULT_AI_SUMMARY,
      JSON.stringify(DEFAULT_SOCIAL_LINKS),
      now,
    );
  }

  // Always ensure newly added seed keywords exist (never overwrites or deletes custom admin keywords)
  const ins = db.prepare(`
    INSERT OR IGNORE INTO seo_keywords (keyword, lang, group_name, weight, active, sort_order, updated_at)
    VALUES (?, ?, ?, ?, 1, ?, ?)
  `);
  SEED_KEYWORDS.forEach(([keyword, lang, groupName, weight], idx) => {
    ins.run(keyword, lang, groupName, weight, idx, now);
  });
}

seedSeoIfEmpty();

const safeJsonArray = (str, fallback = []) => {
  try {
    const parsed = JSON.parse(str || '[]');
    return Array.isArray(parsed) ? parsed : fallback;
  } catch {
    return fallback;
  }
};

const formatSettings = (row) => {
  if (!row) return null;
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
    socialLinks: safeJsonArray(row.social_links_json, DEFAULT_SOCIAL_LINKS),
    updatedAt: row.updated_at,
  };
};

const formatKeyword = (row) => ({
  id: row.id,
  keyword: row.keyword,
  lang: row.lang,
  groupName: row.group_name,
  weight: Number(row.weight || 5),
  active: Boolean(row.active),
  sortOrder: Number(row.sort_order || 0),
  updatedAt: row.updated_at,
});

const getSeoSettings = () => formatSettings(db.prepare('SELECT * FROM seo_settings WHERE id = 1').get());

const updateSeoSettings = (data = {}) => {
  const cur = getSeoSettings() || {};
  const now = new Date().toISOString();
  const socialLinks = Array.isArray(data.socialLinks)
    ? data.socialLinks.map((s) => String(s || '').trim()).filter(Boolean)
    : cur.socialLinks || DEFAULT_SOCIAL_LINKS;

  db.prepare(`
    UPDATE seo_settings SET
      site_title = ?,
      meta_description = ?,
      canonical_base_url = ?,
      og_image = ?,
      author_name = ?,
      organization_name = ?,
      location_text = ?,
      geo_region = ?,
      geo_placename = ?,
      geo_lat = ?,
      geo_lng = ?,
      robots_policy = ?,
      allow_ai_bots = ?,
      ai_summary = ?,
      social_links_json = ?,
      updated_at = ?
    WHERE id = 1
  `).run(
    String(data.siteTitle ?? cur.siteTitle ?? '').trim(),
    String(data.metaDescription ?? cur.metaDescription ?? '').trim(),
    String(data.canonicalBaseUrl ?? cur.canonicalBaseUrl ?? '').trim().replace(/\/+$/, ''),
    String(data.ogImage ?? cur.ogImage ?? '').trim(),
    String(data.authorName ?? cur.authorName ?? '').trim(),
    String(data.organizationName ?? cur.organizationName ?? '').trim(),
    String(data.locationText ?? cur.locationText ?? '').trim(),
    String(data.geoRegion ?? cur.geoRegion ?? 'NP-P6').trim(),
    String(data.geoPlacename ?? cur.geoPlacename ?? '').trim(),
    String(data.geoLat ?? cur.geoLat ?? '28.4291147').trim(),
    String(data.geoLng ?? cur.geoLng ?? '82.3414681').trim(),
    String(data.robotsPolicy ?? cur.robotsPolicy ?? 'index, follow').trim(),
    data.allowAiBots !== undefined ? (data.allowAiBots ? 1 : 0) : (cur.allowAiBots ? 1 : 0),
    String(data.aiSummary ?? cur.aiSummary ?? '').trim(),
    JSON.stringify(socialLinks),
    now,
  );

  return getSeoSettings();
};

const listSeoKeywords = ({ includeInactive = false } = {}) => {
  const sql = includeInactive
    ? 'SELECT * FROM seo_keywords ORDER BY weight DESC, sort_order ASC, id ASC'
    : 'SELECT * FROM seo_keywords WHERE active = 1 ORDER BY weight DESC, sort_order ASC, id ASC';
  return db.prepare(sql).all().map(formatKeyword);
};

const createSeoKeyword = ({ keyword, lang = 'both', groupName = 'brand', weight = 5, active = true }) => {
  const clean = String(keyword || '').trim();
  if (!clean) throw new Error('Keyword is required');
  const safeLang = ['en', 'ne', 'both'].includes(lang) ? lang : 'both';
  const safeWeight = Math.min(10, Math.max(1, Number(weight) || 5));
  const now = new Date().toISOString();
  const maxOrder = db.prepare('SELECT COALESCE(MAX(sort_order), 0) AS m FROM seo_keywords').get().m;

  const info = db.prepare(`
    INSERT INTO seo_keywords (keyword, lang, group_name, weight, active, sort_order, updated_at)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `).run(clean, safeLang, String(groupName || 'general').trim(), safeWeight, active ? 1 : 0, maxOrder + 1, now);

  return formatKeyword(db.prepare('SELECT * FROM seo_keywords WHERE id = ?').get(info.lastInsertRowid));
};

const bulkAddSeoKeywords = ({ text = '', lang = 'both', groupName = 'general', weight = 5 }) => {
  const items = String(text || '')
    .split(/[\n,;]+/)
    .map((s) => s.trim())
    .filter(Boolean);
  const safeLang = ['en', 'ne', 'both'].includes(lang) ? lang : 'both';
  const safeWeight = Math.min(10, Math.max(1, Number(weight) || 5));
  const now = new Date().toISOString();
  const ins = db.prepare(`
    INSERT OR IGNORE INTO seo_keywords (keyword, lang, group_name, weight, active, sort_order, updated_at)
    VALUES (?, ?, ?, ?, 1, ?, ?)
  `);
  let added = 0;
  let maxOrder = db.prepare('SELECT COALESCE(MAX(sort_order), 0) AS m FROM seo_keywords').get().m;
  for (const kw of items) {
    maxOrder += 1;
    const res = ins.run(kw, safeLang, String(groupName || 'general').trim(), safeWeight, maxOrder, now);
    if (res.changes > 0) added += 1;
  }
  return { added, totalSubmitted: items.length, data: listSeoKeywords({ includeInactive: true }) };
};

const updateSeoKeyword = (id, data = {}) => {
  const existing = db.prepare('SELECT * FROM seo_keywords WHERE id = ?').get(Number(id));
  if (!existing) return null;
  const keyword = data.keyword !== undefined ? String(data.keyword).trim() : existing.keyword;
  const lang = data.lang !== undefined && ['en', 'ne', 'both'].includes(data.lang) ? data.lang : existing.lang;
  const groupName = data.groupName !== undefined ? String(data.groupName).trim() : existing.group_name;
  const weight = data.weight !== undefined ? Math.min(10, Math.max(1, Number(data.weight) || 5)) : existing.weight;
  const active = data.active !== undefined ? (data.active ? 1 : 0) : existing.active;
  const now = new Date().toISOString();

  db.prepare(`
    UPDATE seo_keywords SET keyword = ?, lang = ?, group_name = ?, weight = ?, active = ?, updated_at = ?
    WHERE id = ?
  `).run(keyword, lang, groupName, weight, active, now, Number(id));

  return formatKeyword(db.prepare('SELECT * FROM seo_keywords WHERE id = ?').get(Number(id)));
};

const deleteSeoKeyword = (id) => db.prepare('DELETE FROM seo_keywords WHERE id = ?').run(Number(id)).changes > 0;

/**
 * Generates structured JSON-LD `@graph` tailored for BOTH search browsers
 * (Google/Bing Rich Results) and AI agents (ChatGPT, Claude, DeepSeek, Perplexity, Gemini).
 */
const buildJsonLdGraph = (settings, keywords) => {
  const baseUrl = settings.canonicalBaseUrl || 'https://dhakaltradersandsuppliers.com.np';
  const orgId = `${baseUrl}/#organization`;
  const personId = `${baseUrl}/#dipak-sharma`;
  const products = getInventoryProducts ? getInventoryProducts() : [];
  const articles = blogDb.getBlogArticles ? blogDb.getBlogArticles({ includeDrafts: false }) : [];
  const kwList = keywords.map((k) => k.keyword);

  return {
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
        telephone: ['+977-9857823400', '+977-9844966734'],
        email: 'info@dhakaltradersandsuppliers.com.np',
        address: {
          '@type': 'PostalAddress',
          streetAddress: 'Bathan, Bagchaur Municipality-9',
          addressLocality: 'Bagchaur',
          addressRegion: 'Salyan, Karnali Province',
          addressCountry: 'NP',
        },
        geo: {
          '@type': 'GeoCoordinates',
          latitude: Number(settings.geoLat) || 28.4291147,
          longitude: Number(settings.geoLng) || 82.3414681,
        },
        openingHoursSpecification: [
          {
            '@type': 'OpeningHoursSpecification',
            dayOfWeek: ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'],
            opens: '07:00',
            closes: '19:00',
          },
        ],
        areaServed: [
          'Bathan', 'Bagchaur', 'Salyan', 'Kapurkot', 'Srinagar', 'Tharmare',
          'Karnali Province', 'Surkhet', 'Dang', 'Tulsipur', 'Ghorahi',
          'Nepalgunj', 'Butwal', 'Bhairahawa', 'Pokhara', 'Kathmandu',
          'Lumbini', 'Chitwan', 'Biratnagar', 'Janakpur', 'Nepal',
        ],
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
        homeLocation: {
          '@type': 'Place',
          name: settings.locationText,
          address: {
            '@type': 'PostalAddress',
            streetAddress: 'Bathan, Bagchaur-9',
            addressLocality: 'Salyan',
            addressRegion: 'Karnali Province',
            addressCountry: 'NP',
          },
        },
        telephone: '+977-9857823400',
        email: 'dipak.sharma@dhakaltradersandsuppliers.com.np',
        url: `${baseUrl}/about-us#chairman`,
        knowsAbout: [
          'Salyani Timur (Zanthoxylum armatum)',
          'Medicinal Herbs Trading in Nepal',
          'Agricultural Produce Supply Chain',
          'Kiwi and Citrus Orchards in Bathan, Salyan',
          'Farmer-Friendly Wholesale Commerce',
        ],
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
              availability: Number(p.stock || 0) > 0
                ? 'https://schema.org/InStock'
                : 'https://schema.org/OutOfStock',
              seller: { '@id': orgId },
            },
          },
        })),
      },
      {
        '@type': 'FAQPage',
        mainEntity: [
          {
            '@type': 'Question',
            name: 'Who founded Dhakal Traders & Suppliers in Bathan, Bagchaur-9, Salyan?',
            acceptedAnswer: {
              '@type': 'Answer',
              text: 'Dhakal Traders & Suppliers was founded in 2062 B.S. (2005 A.D.) by Dipak Sharma (दिपक शर्मा) in Bathan, Bagchaur Municipality-9, Salyan District, Karnali Province, Nepal.',
            },
          },
          {
            '@type': 'Question',
            name: 'What Salyani products does Dhakal Traders & Suppliers offer wholesale and retail?',
            acceptedAnswer: {
              '@type': 'Answer',
              text: 'We trade Salyani Timur (Timbur / Zanthoxylum armatum), medicinal herbs, fresh ginger (aduwa / aaduha), mountain potato (aalu), local lemon (kagati), oranges (suntala), Bathan kiwi fruit, garlic (lasun), turmeric (besar), hemp seeds (bhango), beans (simi), agricultural inputs, and daily consumer essentials.',
            },
          },
          {
            '@type': 'Question',
            name: 'Which famous places in Salyan and cities in Nepal are served?',
            acceptedAnswer: {
              '@type': 'Answer',
              text: 'Located near Salyan landmarks including Kupinde Daha (Kupinde Lake), Khairabang Bhagwati Temple, Chhatreshwori Shaktipeeth, Salyan Khalanga, Kapurkot, Srinagar, and Tharmare, we dispatch wholesale shipments across Kathmandu, Pokhara, Dang, Nepalgunj, Butwal, Bhairahawa, Surkhet, Lumbini, and Chitwan.',
            },
          },
        ],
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
};

const getPublicSeoBundle = () => {
  const settings = getSeoSettings();
  const keywords = listSeoKeywords({ includeInactive: false });
  return {
    settings,
    keywords,
    keywordsText: keywords.map((k) => k.keyword).join(', '),
    jsonLd: buildJsonLdGraph(settings, keywords),
  };
};

module.exports = {
  getSeoSettings,
  updateSeoSettings,
  listSeoKeywords,
  createSeoKeyword,
  bulkAddSeoKeywords,
  updateSeoKeyword,
  deleteSeoKeyword,
  getPublicSeoBundle,
  buildJsonLdGraph,
};
