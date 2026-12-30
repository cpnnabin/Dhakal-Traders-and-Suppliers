const fs = require('fs');
const path = require('path');
const { DatabaseSync } = require('node:sqlite');

const DATA_DIR = path.resolve(__dirname, '../data');
const DB_PATH = process.env.TEST_DB_PATH ? path.resolve(process.env.TEST_DB_PATH) : path.join(DATA_DIR, 'inventory.sqlite');
const UPLOAD_DIR = path.join(DATA_DIR, 'uploads');
if (!fs.existsSync(UPLOAD_DIR)) {
  fs.mkdirSync(UPLOAD_DIR, { recursive: true });
}

if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

const db = new DatabaseSync(DB_PATH);
db.exec('PRAGMA journal_mode = WAL;');
db.exec('PRAGMA busy_timeout = 5000;');
db.exec('PRAGMA foreign_keys = ON;');

// ─── Schema (mirrors D:\inventory_management-main\inventory_management-main) ──
db.exec(`
  CREATE TABLE IF NOT EXISTS categories (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    slug TEXT NOT NULL UNIQUE,
    name TEXT NOT NULL UNIQUE,
    nameNe TEXT NOT NULL DEFAULT '',
    description TEXT NOT NULL DEFAULT ''
  );

  CREATE TABLE IF NOT EXISTS suppliers (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    contact_email TEXT NOT NULL DEFAULT '',
    phone TEXT NOT NULL DEFAULT '',
    address TEXT NOT NULL DEFAULT ''
  );

  CREATE TABLE IF NOT EXISTS customers (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    email TEXT NOT NULL DEFAULT '',
    phone TEXT NOT NULL DEFAULT '',
    address TEXT NOT NULL DEFAULT ''
  );

  CREATE TABLE IF NOT EXISTS products (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    nameEn TEXT NOT NULL,
    nameNe TEXT NOT NULL DEFAULT '',
    subEn TEXT NOT NULL DEFAULT '',
    subNe TEXT NOT NULL DEFAULT '',
    descEn TEXT NOT NULL DEFAULT '',
    descNe TEXT NOT NULL DEFAULT '',
    category_id INTEGER NOT NULL,
    supplier_id INTEGER,
    price REAL NOT NULL DEFAULT 0,
    stock INTEGER NOT NULL DEFAULT 0,
    unit TEXT NOT NULL DEFAULT 'kg',
    img TEXT NOT NULL DEFAULT '',
    highlight INTEGER NOT NULL DEFAULT 0,
    href TEXT NOT NULL DEFAULT '#products',
    updated_at TEXT NOT NULL DEFAULT (datetime('now')),
    FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE RESTRICT,
    FOREIGN KEY (supplier_id) REFERENCES suppliers(id) ON DELETE SET NULL
  );

  CREATE TABLE IF NOT EXISTS orders (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    order_type TEXT NOT NULL CHECK(order_type IN ('sale', 'purchase')),
    status TEXT NOT NULL DEFAULT 'completed' CHECK(status IN ('completed', 'partial', 'failed')),
    customer_id INTEGER,
    supplier_id INTEGER,
    customer_name TEXT NOT NULL DEFAULT '',
    customer_phone TEXT NOT NULL DEFAULT '',
    customer_email TEXT NOT NULL DEFAULT '',
    customer_address TEXT NOT NULL DEFAULT '',
    notes TEXT NOT NULL DEFAULT '',
    total REAL NOT NULL DEFAULT 0,
    date TEXT NOT NULL,
    FOREIGN KEY (customer_id) REFERENCES customers(id) ON DELETE SET NULL,
    FOREIGN KEY (supplier_id) REFERENCES suppliers(id) ON DELETE SET NULL
  );

  CREATE TABLE IF NOT EXISTS site_settings (
    id INTEGER PRIMARY KEY CHECK (id = 1),
    site_name_en TEXT NOT NULL DEFAULT 'Dhakal Traders & Suppliers',
    site_name_ne TEXT NOT NULL DEFAULT 'ढकाल ट्रेडर्स एण्ड सप्लायर्स',
    tagline_en TEXT NOT NULL DEFAULT '',
    tagline_ne TEXT NOT NULL DEFAULT '',
    logo_url TEXT NOT NULL DEFAULT '',
    owner_name_en TEXT NOT NULL DEFAULT 'Dipak Sharma',
    owner_name_ne TEXT NOT NULL DEFAULT 'दिपक शर्मा',
    owner_role_en TEXT NOT NULL DEFAULT 'Proprietor',
    owner_role_ne TEXT NOT NULL DEFAULT 'प्रोप्राइटर',
    owner_image_url TEXT NOT NULL DEFAULT '',
    owner_phone TEXT NOT NULL DEFAULT '+977-9857823400',
    owner_email TEXT NOT NULL DEFAULT 'dipak.sharma@dhakaltradersandsuppliers.com.np',
    owner_summary_en TEXT NOT NULL DEFAULT '',
    owner_summary_ne TEXT NOT NULL DEFAULT '',
    updated_at TEXT NOT NULL DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS team_members (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name_en TEXT NOT NULL DEFAULT '',
    name_ne TEXT NOT NULL DEFAULT '',
    role_en TEXT NOT NULL DEFAULT '',
    role_ne TEXT NOT NULL DEFAULT '',
    dept_en TEXT NOT NULL DEFAULT '',
    dept_ne TEXT NOT NULL DEFAULT '',
    photo_media_id INTEGER,
    phone TEXT NOT NULL DEFAULT '',
    email TEXT NOT NULL DEFAULT '',
    sort_order INTEGER NOT NULL DEFAULT 0,
    is_visible INTEGER NOT NULL DEFAULT 1,
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    FOREIGN KEY (photo_media_id) REFERENCES media(id) ON DELETE SET NULL
  );

  CREATE TABLE IF NOT EXISTS media (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    url TEXT NOT NULL,
    filename TEXT NOT NULL,
    mime TEXT NOT NULL,
    size_bytes INTEGER NOT NULL DEFAULT 0,
    width INTEGER,
    height INTEGER,
    uploaded_by TEXT,
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS product_images (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    product_id INTEGER NOT NULL,
    media_id INTEGER NOT NULL,
    sort_order INTEGER NOT NULL DEFAULT 0,
    is_primary INTEGER NOT NULL DEFAULT 0,
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE,
    FOREIGN KEY (media_id) REFERENCES media(id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS order_items (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    order_id INTEGER NOT NULL,
    product_id INTEGER,
    product_name TEXT NOT NULL,
    unit TEXT NOT NULL DEFAULT 'kg',
    quantity INTEGER NOT NULL,
    price REAL NOT NULL,
    line_total REAL NOT NULL,
    FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE,
    FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE SET NULL
  );
`);

// Migration: add extended owner-profile columns to existing site_settings.
try {
  const ssCols = db.prepare('PRAGMA table_info(site_settings)').all().map((c) => c.name);
  const ssAdds = [
    ['owner_hometown_en', "TEXT NOT NULL DEFAULT 'Bagchaur-9, Bathan, Salyan'"],
    ['owner_hometown_ne', "TEXT NOT NULL DEFAULT 'बागचौर–९, बथान, सल्यान'"],
    ['owner_handle', "TEXT NOT NULL DEFAULT '@dipaksharma'"],
    ['owner_website', "TEXT NOT NULL DEFAULT 'https://dhakaltradersandsuppliers.com.np'"],
    ['owner_biography_json', "TEXT NOT NULL DEFAULT '[]'"],
    ['owner_quotes_json', "TEXT NOT NULL DEFAULT '[]'"],
    ['owner_mission_points_json', "TEXT NOT NULL DEFAULT '[]'"],
    ['owner_kpis_json', "TEXT NOT NULL DEFAULT '[]'"],
  ];
  for (const [col, def] of ssAdds) {
    if (!ssCols.includes(col)) {
      db.prepare('ALTER TABLE site_settings ADD COLUMN ' + col + ' ' + def).run();
    }
  }
} catch { /* ignore on fresh DBs */ }

// ─── Idempotent Seed ──────────────────────────────────────────────────────────
const slugify = (str) =>
  String(str || 'general')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '') || 'category';

function seedIfEmpty() {
  const catCount = db.prepare('SELECT COUNT(*) AS cnt FROM categories').get().cnt;
  if (catCount === 0) {
    const insertCat = db.prepare(
      'INSERT INTO categories (slug, name, nameNe, description) VALUES (?, ?, ?, ?)',
    );
    const seedCats = [
      ['herbs', 'Herbs & Spices', 'जडीबुटी र मसला', 'Medicinal herbs and spice products from Salyan'],
      ['agriculture', 'Agriculture', 'कृषि उत्पादन', 'Fresh agricultural produce sourced from local farmers'],
      ['grains', 'Grains & Pulses', 'खाद्यान्न र गेडागुडी', 'Food grains and pulses in bulk or retail quantities'],
      ['daily', 'Daily Goods', 'दैनिक वस्तुहरू', 'Essential daily consumer products'],
    ];
    for (const c of seedCats) insertCat.run(...c);
  }

  const supCount = db.prepare('SELECT COUNT(*) AS cnt FROM suppliers').get().cnt;
  if (supCount === 0) {
    db.prepare(
      'INSERT INTO suppliers (name, contact_email, phone, address) VALUES (?, ?, ?, ?)',
    ).run(
      'Dhakal Traders & Suppliers',
      'info@dhakaltradersandsuppliers.com.np',
      '+977-9857823400',
      'Bagchaur Municipality-9, Salyan, Nepal',
    );
  }

  const prodCount = db.prepare('SELECT COUNT(*) AS cnt FROM products').get().cnt;
  if (prodCount === 0) {
    const catBySlug = (slug) =>
      db.prepare('SELECT id FROM categories WHERE slug = ?').get(slug)?.id || 1;
    const defaultSupId = db.prepare('SELECT id FROM suppliers ORDER BY id LIMIT 1').get()?.id || null;

    const insertProd = db.prepare(`
      INSERT INTO products (
        nameEn, nameNe, subEn, subNe, descEn, descNe,
        category_id, supplier_id, price, stock, unit, img, highlight, href, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    const now = new Date().toISOString();
    const seedProducts = [
      [
        'Medicinal Herbs', 'जडीबुटी', 'Herbs', 'जडीबुटी',
        'Premium quality medicinal herbs collected from the hills of Salyan. Cleaned, graded, and packed on demand.',
        'सल्यानका पहाडी भेगबाट संकलित उच्च गुणस्तरका औषधीय जडीबुटीहरू। माग अनुसार सफा, ग्रेड र प्याकेज गरी उपलब्ध।',
        catBySlug('herbs'), defaultSupId, 850, 500, 'kg',
        'https://images.unsplash.com/photo-1532336414038-cf19250c5757?w=600&q=80', 1, '#herbs', now,
      ],
      [
        'Timur (Sichuan Pepper)', 'टिमुर', 'Herb / Spice', 'जडीबुटी / मसला',
        'Zanthoxylum armatum — prized Salyani Timur with bold citrus-pepper aroma. Wholesale batches of 10–15 tonnes available.',
        'Zanthoxylum armatum — सल्यानी टिमुर, तीव्र सुगन्ध र औषधीय गुणका लागि प्रसिद्ध। थोक लटमा १०–१५ टन सम्म उपलब्ध।',
        catBySlug('herbs'), defaultSupId, 1200, 2000, 'kg',
        'https://images.unsplash.com/photo-1599940824399-b87987ceb72a?w=600&q=80', 1, '#timur', now,
      ],
      [
        'Fresh Organic Ginger', 'अदुवा', 'Fresh Ginger', 'ताजा अदुवा',
        'Fresh organic ginger from Salyan farms. Available year-round for retail and wholesale buyers.',
        'सल्यानका फार्मबाट ताजा अर्गानिक अदुवा। केजीमा उपलब्ध। खुद्रा र थोक दुवैमा।',
        catBySlug('agriculture'), defaultSupId, 120, 300, 'kg',
        'https://images.unsplash.com/photo-1615485500704-8e990f9900f7?w=600&q=80', 0, '#ginger', now,
      ],
      [
        'Hemp Seeds (Bhango)', 'भाङ्गो', 'Traditional Seeds', 'परम्परागत बीउ',
        'Traditional Salyani hemp seeds (Bhango). Used in traditional cooking and herbal preparations.',
        'परम्परागत सल्यानी भाङका दानाहरू। परम्परागत खाना र जडीबुटी तयारीमा प्रयोग।',
        catBySlug('agriculture'), defaultSupId, 350, 150, 'kg',
        'https://images.unsplash.com/photo-1586201375761-83865001e31c?w=600&q=80', 0, '#hemp-seeds', now,
      ],
      [
        'Local Fresh Garlic', 'लसुन', 'Fresh Garlic', 'ताजा लसुन',
        'Fresh locally grown garlic with high pungency and long shelf-life.',
        'ताजा स्थानीय लसुन। तीव्र सुगन्ध र लामो भण्डारण क्षमता भएको।',
        catBySlug('agriculture'), defaultSupId, 180, 200, 'kg',
        'https://images.unsplash.com/photo-1540148426945-6cf22a6b2383?w=600&q=80', 0, '#garlic', now,
      ],
      [
        'Salyani Beans (Simi)', 'सिमी', 'Beans', 'सिमी',
        'Locally harvested beans. Nutritious, farm-fresh, available in bulk and retail packs.',
        'स्थानीय रूपमा उत्पादित सिमी। पौष्टिक, ताजा, थोक र खुद्रा प्याकेजमा।',
        catBySlug('grains'), defaultSupId, 90, 400, 'kg',
        'https://images.unsplash.com/photo-1551462147-ff29053bfc14?w=600&q=80', 0, '#beans', now,
      ],
      [
        'Mixed Food Grains', 'खाद्यान्न', 'Grains', 'खाद्यान्न',
        'Mixed food grains including rice, maize, wheat, and millet sourced from Salyan farms.',
        'धान, मकै, गहुँ र कोदो लगायत मिश्रित खाद्यान्न सल्यानका फार्मबाट।',
        catBySlug('grains'), defaultSupId, 75, 1000, 'kg',
        'https://images.unsplash.com/photo-1574323347407-f5e1ad6d020b?w=600&q=80', 0, '#grains', now,
      ],
      [
        'Agricultural Supplies', 'कृषि सामग्री', 'Agri Materials', 'कृषि सामग्री',
        'Quality organic fertilizers, seeds, and tools for farmers. Available on demand.',
        'गुणस्तरीय जैविक मल, बीउ र उपकरण। माग अनुसार उपलब्ध।',
        catBySlug('agriculture'), defaultSupId, 500, 80, 'pack',
        'https://images.unsplash.com/photo-1416879595882-3373a0480b5b?w=600&q=80', 0, '#agri-materials', now,
      ],
      [
        'Daily Consumables', 'दैनिक उपभोग्य वस्तुहरू', 'Daily Goods', 'दैनिक वस्तुहरू',
        'Everyday essentials: edible oils (mustard, sunflower, soybean), salt, spices, and more.',
        'दैनिक आवश्यक वस्तुहरू: खाने तेल (तोरी, सनफ्लावर, भटमास), नुन, मसला र अन्य।',
        catBySlug('daily'), defaultSupId, 200, 600, 'pack',
        'https://images.unsplash.com/photo-1604719312566-8912e9227c6a?w=600&q=80', 0, '#daily-items', now,
      ],
    ];

    for (const p of seedProducts) insertProd.run(...p);
  }

  const settingsCount = db.prepare('SELECT COUNT(*) AS cnt FROM site_settings').get().cnt;
  if (settingsCount === 0) {
    db.prepare(
      `INSERT INTO site_settings (
        id, site_name_en, site_name_ne, tagline_en, tagline_ne, logo_url,
        owner_name_en, owner_name_ne, owner_role_en, owner_role_ne, owner_image_url,
        owner_phone, owner_email, owner_summary_en, owner_summary_ne
      ) VALUES (1, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    ).run(
      'Dhakal Traders & Suppliers',
      'ढकाल ट्रेडर्स एण्ड सप्लायर्स',
      'We offer various daily consumer goods and trade in various medicinal herbs.',
      'विभिन्न दैनिक उपभोग्य सामानहरू पाइन्छन् साथै विभिन्न जडीबुटी खरिद बिक्री गरिन्छ।',
      '',
      'Dipak Sharma',
      'दिपक शर्मा',
      'Proprietor',
      'प्रोप्राइटर',
      '',
      '+977-9857823400',
      'dipak.sharma@dhakaltradersandsuppliers.com.np',
      '',
      ''
    );
  }
}

seedIfEmpty();

// Seed a default team member (the founder) if none exist.
try {
  const tmCount = db.prepare('SELECT COUNT(*) AS cnt FROM team_members').get().cnt;
  if (tmCount === 0) {
    db.prepare(
      `INSERT INTO team_members (name_en, name_ne, role_en, role_ne, dept_en, dept_ne, phone, email, sort_order, is_visible)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 1)`,
    ).run(
      'Dipak Sharma',
      'दिपक शर्मा',
      'Proprietor',
      'प्रोप्राइटर',
      'Executive',
      'नेतृत्व',
      '+977-9857823400',
      'dipak.sharma@dhakaltradersandsuppliers.com.np',
      1,
    );
  }
} catch { /* ignore */ }

// ─── Safe schema migration for international-standard product details ─────────
const { PRODUCT_SPECS, SEED_REVIEWS } = require('./productSeedSpecs');

const EXTRA_PRODUCT_COLS = [
  ['sku', "TEXT NOT NULL DEFAULT ''"],
  ['mrp', 'REAL NOT NULL DEFAULT 0'],
  ['origin', "TEXT NOT NULL DEFAULT ''"],
  ['rating', 'REAL NOT NULL DEFAULT 4.8'],
  ['review_count', 'INTEGER NOT NULL DEFAULT 0'],
  ['delivery_note', "TEXT NOT NULL DEFAULT ''"],
  ['warranty_badge', "TEXT NOT NULL DEFAULT ''"],
  ['images_json', "TEXT NOT NULL DEFAULT '[]'"],
  ['variants_json', "TEXT NOT NULL DEFAULT '[]'"],
  ['highlights_json', "TEXT NOT NULL DEFAULT '[]'"],
  ['specs_json', "TEXT NOT NULL DEFAULT '[]'"],
  ['overview_en', "TEXT NOT NULL DEFAULT ''"],
  ['overview_ne', "TEXT NOT NULL DEFAULT ''"],
];

const existingCols = new Set(db.prepare('PRAGMA table_info(products)').all().map((c) => c.name));
for (const [colName, colDef] of EXTRA_PRODUCT_COLS) {
  if (!existingCols.has(colName)) {
    db.exec(`ALTER TABLE products ADD COLUMN ${colName} ${colDef};`);
  }
}

db.exec(`
  CREATE TABLE IF NOT EXISTS product_reviews (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    product_id INTEGER NOT NULL,
    author_name TEXT NOT NULL,
    rating INTEGER NOT NULL CHECK(rating >= 1 AND rating <= 5),
    comment TEXT NOT NULL DEFAULT '',
    created_at TEXT NOT NULL,
    FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE
  );
`);

function seedProductSpecsIfEmpty() {
  const upd = db.prepare(`
    UPDATE products SET
      sku = ?, mrp = ?, origin = ?, rating = ?, delivery_note = ?, warranty_badge = ?,
      images_json = ?, variants_json = ?, highlights_json = ?, specs_json = ?,
      overview_en = ?, overview_ne = ?
    WHERE id = ? AND (specs_json = '[]' OR specs_json = '')
  `);

  for (const [idStr, s] of Object.entries(PRODUCT_SPECS)) {
    upd.run(
      s.sku, s.mrp, s.origin, s.rating, s.delivery_note, s.warranty_badge,
      JSON.stringify(s.images), JSON.stringify(s.variants),
      JSON.stringify(s.highlights), JSON.stringify(s.specs),
      s.overviewEn, s.overviewNe, Number(idStr),
    );
  }

  if (db.prepare('SELECT COUNT(*) AS cnt FROM product_reviews').get().cnt === 0) {
    const insRev = db.prepare(
      'INSERT INTO product_reviews (product_id, author_name, rating, comment, created_at) VALUES (?, ?, ?, ?, ?)',
    );
    const now = new Date().toISOString();
    for (const r of SEED_REVIEWS) {
      if (db.prepare('SELECT id FROM products WHERE id = ?').get(r.product_id)) {
        insRev.run(r.product_id, r.author_name, r.rating, r.comment, now);
      }
    }
    const allProds = db.prepare('SELECT id FROM products').all();
    for (const p of allProds) {
      const stats = db.prepare('SELECT COUNT(*) AS cnt, AVG(rating) AS avg FROM product_reviews WHERE product_id = ?').get(p.id);
      if (stats.cnt > 0) {
        db.prepare('UPDATE products SET review_count = ?, rating = ? WHERE id = ?').run(
          stats.cnt, Math.round(stats.avg * 10) / 10, p.id,
        );
      }
    }
  }
}

seedProductSpecsIfEmpty();

const safeParseJson = (str, fallback = []) => {
  if (Array.isArray(str)) return str;
  try {
    const parsed = JSON.parse(str || '[]');
    return Array.isArray(parsed) ? parsed : fallback;
  } catch {
    return fallback;
  }
};

// ─── Row Formatters ───────────────────────────────────────────────────────────
const formatProduct = (row) => {
  if (!row) return null;
  const images = safeParseJson(row.images_json);
  return {
    id: row.id,
    sku: row.sku || `DTS-${String(row.id).padStart(3, '0')}`,
    nameEn: row.nameEn,
    nameNe: row.nameNe,
    subEn: row.subEn,
    subNe: row.subNe,
    descEn: row.descEn,
    descNe: row.descNe,
    category_id: row.category_id,
    category: row.category_slug || 'general',
    categoryName: row.category_name || '',
    categoryNameNe: row.category_nameNe || '',
    supplier_id: row.supplier_id,
    supplierName: row.supplier_name || '',
    price: Number(row.price),
    mrp: Number(row.mrp) || 0,
    origin: row.origin || 'Bagchaur, Salyan, Nepal',
    rating: Number(row.rating) || 4.8,
    review_count: Number(row.review_count) || 0,
    delivery_note: row.delivery_note || 'Dispatch within 24 hrs from Bagchaur, Salyan',
    warranty_badge: row.warranty_badge || '100% Quality Graded',
    stock: Number(row.stock),
    unit: row.unit || 'kg',
    img: row.img || images[0] || '',
    images: images.length > 0 ? images : (row.img ? [row.img] : []),
    variants: safeParseJson(row.variants_json),
    highlights: safeParseJson(row.highlights_json),
    specs: safeParseJson(row.specs_json),
    overviewEn: row.overview_en || row.descEn || '',
    overviewNe: row.overview_ne || row.descNe || '',
    highlight: Boolean(row.highlight),
    href: row.href || '#products',
    updated_at: row.updated_at,
  };
};

const PRODUCT_SELECT = `
  SELECT
    p.*,
    c.slug AS category_slug,
    c.name AS category_name,
    c.nameNe AS category_nameNe,
    s.name AS supplier_name
  FROM products p
  LEFT JOIN categories c ON c.id = p.category_id
  LEFT JOIN suppliers s ON s.id = p.supplier_id
`;

// ─── Categories ───────────────────────────────────────────────────────────────
const getCategories = () =>
  db.prepare(`
    SELECT c.*, COUNT(p.id) AS product_count
    FROM categories c
    LEFT JOIN products p ON p.category_id = c.id
    GROUP BY c.id
    ORDER BY c.id ASC
  `).all();

const getCategoryById = (id) =>
  db.prepare('SELECT * FROM categories WHERE id = ?').get(Number(id)) || null;

const createCategory = ({ slug, name, nameNe = '', description = '' }) => {
  const finalSlug = slugify(slug || name);
  const info = db.prepare(
    'INSERT INTO categories (slug, name, nameNe, description) VALUES (?, ?, ?, ?)',
  ).run(finalSlug, String(name).trim(), String(nameNe).trim(), String(description).trim());
  return getCategoryById(info.lastInsertRowid);
};

const updateCategory = (id, data) => {
  const existing = getCategoryById(id);
  if (!existing) return null;
  const next = {
    slug: data.slug !== undefined ? slugify(data.slug) : existing.slug,
    name: data.name !== undefined ? String(data.name).trim() : existing.name,
    nameNe: data.nameNe !== undefined ? String(data.nameNe).trim() : existing.nameNe,
    description: data.description !== undefined ? String(data.description).trim() : existing.description,
  };
  db.prepare(
    'UPDATE categories SET slug = ?, name = ?, nameNe = ?, description = ? WHERE id = ?',
  ).run(next.slug, next.name, next.nameNe, next.description, Number(id));
  return getCategoryById(id);
};

const deleteCategory = (id) => {
  const count = db.prepare('SELECT COUNT(*) AS cnt FROM products WHERE category_id = ?').get(Number(id)).cnt;
  if (count > 0) {
    const err = new Error('Cannot delete category that still has products. Move or delete products first.');
    err.statusCode = 400;
    throw err;
  }
  const info = db.prepare('DELETE FROM categories WHERE id = ?').run(Number(id));
  return info.changes > 0;
};

// ─── Suppliers ────────────────────────────────────────────────────────────────
const getSuppliers = () => db.prepare('SELECT * FROM suppliers ORDER BY id ASC').all();
const getSupplierById = (id) =>
  db.prepare('SELECT * FROM suppliers WHERE id = ?').get(Number(id)) || null;

const createSupplier = ({ name, contact_email = '', phone = '', address = '' }) => {
  const info = db.prepare(
    'INSERT INTO suppliers (name, contact_email, phone, address) VALUES (?, ?, ?, ?)',
  ).run(String(name).trim(), String(contact_email).trim(), String(phone).trim(), String(address).trim());
  return getSupplierById(info.lastInsertRowid);
};

const updateSupplier = (id, data) => {
  const existing = getSupplierById(id);
  if (!existing) return null;
  db.prepare(
    'UPDATE suppliers SET name = ?, contact_email = ?, phone = ?, address = ? WHERE id = ?',
  ).run(
    data.name !== undefined ? String(data.name).trim() : existing.name,
    data.contact_email !== undefined ? String(data.contact_email).trim() : existing.contact_email,
    data.phone !== undefined ? String(data.phone).trim() : existing.phone,
    data.address !== undefined ? String(data.address).trim() : existing.address,
    Number(id),
  );
  return getSupplierById(id);
};

const deleteSupplier = (id) =>
  db.prepare('DELETE FROM suppliers WHERE id = ?').run(Number(id)).changes > 0;

// ─── Customers ────────────────────────────────────────────────────────────────
const getInventoryCustomers = () => db.prepare('SELECT * FROM customers ORDER BY id DESC').all();
const getInventoryCustomerById = (id) =>
  db.prepare('SELECT * FROM customers WHERE id = ?').get(Number(id)) || null;

const createInventoryCustomer = ({ name, email = '', phone = '', address = '' }) => {
  const info = db.prepare(
    'INSERT INTO customers (name, email, phone, address) VALUES (?, ?, ?, ?)',
  ).run(String(name).trim(), String(email).trim(), String(phone).trim(), String(address).trim());
  return getInventoryCustomerById(info.lastInsertRowid);
};

const updateInventoryCustomer = (id, data) => {
  const existing = getInventoryCustomerById(id);
  if (!existing) return null;
  db.prepare(
    'UPDATE customers SET name = ?, email = ?, phone = ?, address = ? WHERE id = ?',
  ).run(
    data.name !== undefined ? String(data.name).trim() : existing.name,
    data.email !== undefined ? String(data.email).trim() : existing.email,
    data.phone !== undefined ? String(data.phone).trim() : existing.phone,
    data.address !== undefined ? String(data.address).trim() : existing.address,
    Number(id),
  );
  return getInventoryCustomerById(id);
};

const deleteInventoryCustomer = (id) =>
  db.prepare('DELETE FROM customers WHERE id = ?').run(Number(id)).changes > 0;

// ─── Products ─────────────────────────────────────────────────────────────────
const getInventoryProducts = () =>
  db.prepare(`${PRODUCT_SELECT} ORDER BY p.id ASC`).all().map(formatProduct);

const getInventoryProductById = (id) =>
  formatProduct(db.prepare(`${PRODUCT_SELECT} WHERE p.id = ?`).get(Number(id)));

const createInventoryProduct = (data) => {
  const now = new Date().toISOString();
  const images = Array.isArray(data.images) ? data.images : (data.img ? [data.img] : []);
  const info = db.prepare(`
    INSERT INTO products (
      nameEn, nameNe, subEn, subNe, descEn, descNe,
      category_id, supplier_id, price, mrp, sku, origin, delivery_note, warranty_badge,
      stock, unit, img, images_json, variants_json, highlights_json, specs_json,
      overview_en, overview_ne, highlight, href, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    String(data.nameEn || '').trim(),
    String(data.nameNe || data.nameEn || '').trim(),
    String(data.subEn || '').trim(),
    String(data.subNe || '').trim(),
    String(data.descEn || '').trim(),
    String(data.descNe || '').trim(),
    Number(data.category_id),
    data.supplier_id ? Number(data.supplier_id) : null,
    Math.max(0, Number(data.price) || 0),
    Math.max(0, Number(data.mrp) || 0),
    String(data.sku || '').trim(),
    String(data.origin || 'Bagchaur, Salyan, Nepal').trim(),
    String(data.delivery_note || '').trim(),
    String(data.warranty_badge || '').trim(),
    Math.max(0, Math.floor(Number(data.stock) || 0)),
    String(data.unit || 'kg').trim(),
    String(data.img || images[0] || '').trim(),
    JSON.stringify(images),
    JSON.stringify(Array.isArray(data.variants) ? data.variants : []),
    JSON.stringify(Array.isArray(data.highlights) ? data.highlights : []),
    JSON.stringify(Array.isArray(data.specs) ? data.specs : []),
    String(data.overviewEn || '').trim(),
    String(data.overviewNe || '').trim(),
    data.highlight ? 1 : 0,
    String(data.href || '#products').trim(),
    now,
  );
  return getInventoryProductById(info.lastInsertRowid);
};

const updateInventoryProduct = (id, data) => {
  const existing = getInventoryProductById(id);
  if (!existing) return null;
  const now = new Date().toISOString();
  const nextImages = data.images !== undefined ? safeParseJson(data.images, existing.images) : existing.images;
  const nextVariants = data.variants !== undefined ? safeParseJson(data.variants, existing.variants) : existing.variants;
  const nextHighlights = data.highlights !== undefined ? safeParseJson(data.highlights, existing.highlights) : existing.highlights;
  const nextSpecs = data.specs !== undefined ? safeParseJson(data.specs, existing.specs) : existing.specs;

  db.prepare(`
    UPDATE products SET
      nameEn = ?, nameNe = ?, subEn = ?, subNe = ?, descEn = ?, descNe = ?,
      category_id = ?, supplier_id = ?, price = ?, mrp = ?, sku = ?, origin = ?,
      delivery_note = ?, warranty_badge = ?, stock = ?, unit = ?, img = ?,
      images_json = ?, variants_json = ?, highlights_json = ?, specs_json = ?,
      overview_en = ?, overview_ne = ?, highlight = ?, href = ?, updated_at = ?
    WHERE id = ?
  `).run(
    data.nameEn !== undefined ? String(data.nameEn).trim() : existing.nameEn,
    data.nameNe !== undefined ? String(data.nameNe).trim() : existing.nameNe,
    data.subEn !== undefined ? String(data.subEn).trim() : existing.subEn,
    data.subNe !== undefined ? String(data.subNe).trim() : existing.subNe,
    data.descEn !== undefined ? String(data.descEn).trim() : existing.descEn,
    data.descNe !== undefined ? String(data.descNe).trim() : existing.descNe,
    data.category_id !== undefined ? Number(data.category_id) : existing.category_id,
    data.supplier_id !== undefined ? (data.supplier_id ? Number(data.supplier_id) : null) : existing.supplier_id,
    data.price !== undefined ? Math.max(0, Number(data.price)) : existing.price,
    data.mrp !== undefined ? Math.max(0, Number(data.mrp)) : existing.mrp,
    data.sku !== undefined ? String(data.sku).trim() : existing.sku,
    data.origin !== undefined ? String(data.origin).trim() : existing.origin,
    data.delivery_note !== undefined ? String(data.delivery_note).trim() : existing.delivery_note,
    data.warranty_badge !== undefined ? String(data.warranty_badge).trim() : existing.warranty_badge,
    data.stock !== undefined ? Math.max(0, Math.floor(Number(data.stock))) : existing.stock,
    data.unit !== undefined ? String(data.unit).trim() : existing.unit,
    data.img !== undefined ? String(data.img).trim() : existing.img,
    JSON.stringify(nextImages),
    JSON.stringify(nextVariants),
    JSON.stringify(nextHighlights),
    JSON.stringify(nextSpecs),
    data.overviewEn !== undefined ? String(data.overviewEn).trim() : existing.overviewEn,
    data.overviewNe !== undefined ? String(data.overviewNe).trim() : existing.overviewNe,
    data.highlight !== undefined ? (data.highlight ? 1 : 0) : (existing.highlight ? 1 : 0),
    data.href !== undefined ? String(data.href).trim() : existing.href,
    now,
    Number(id),
  );
  return getInventoryProductById(id);
};

// ─── Product Reviews ──────────────────────────────────────────────────────────
const getProductReviews = (productId) =>
  db.prepare('SELECT * FROM product_reviews WHERE product_id = ? ORDER BY id DESC').all(Number(productId));

const addProductReview = (productId, { author_name, rating, comment = '' }) => {
  const safeRating = Math.max(1, Math.min(5, Math.round(Number(rating) || 5)));
  const now = new Date().toISOString();
  const info = db.prepare(
    'INSERT INTO product_reviews (product_id, author_name, rating, comment, created_at) VALUES (?, ?, ?, ?, ?)',
  ).run(Number(productId), String(author_name || 'Verified Buyer').trim(), safeRating, String(comment || '').trim(), now);
  const stats = db.prepare('SELECT COUNT(*) AS cnt, AVG(rating) AS avg FROM product_reviews WHERE product_id = ?').get(Number(productId));
  db.prepare('UPDATE products SET review_count = ?, rating = ? WHERE id = ?').run(
    stats.cnt, Math.round(stats.avg * 10) / 10, Number(productId),
  );
  return db.prepare('SELECT * FROM product_reviews WHERE id = ?').get(info.lastInsertRowid);
};

const deleteInventoryProduct = (id) =>
  db.prepare('DELETE FROM products WHERE id = ?').run(Number(id)).changes > 0;

// ─── Orders (Preview + Atomic Buy / Sell) ─────────────────────────────────────
const hydrateOrder = (row) => {
  if (!row) return null;
  const items = db.prepare('SELECT * FROM order_items WHERE order_id = ? ORDER BY id ASC').all(row.id);
  return {
    ...row,
    total: Number(row.total),
    items: items.map((it) => ({
      ...it,
      quantity: Number(it.quantity),
      price: Number(it.price),
      line_total: Number(it.line_total),
    })),
  };
};

const getInventoryOrders = () =>
  db.prepare(`
    SELECT o.*, s.name AS supplier_name
    FROM orders o
    LEFT JOIN suppliers s ON s.id = o.supplier_id
    ORDER BY o.id DESC
  `).all().map(hydrateOrder);

const getInventoryOrderById = (id) =>
  hydrateOrder(
    db.prepare(`
      SELECT o.*, s.name AS supplier_name
      FROM orders o
      LEFT JOIN suppliers s ON s.id = o.supplier_id
      WHERE o.id = ?
    `).get(Number(id)),
  );

/**
 * Validates cart items against live DB stock & pricing without mutating DB.
 */
const previewInventoryOrder = ({ order_type = 'sale', items = [] }) => {
  const validItems = [];
  const stockErrors = [];
  let total = 0;

  for (const raw of items) {
    const productId = Number(raw.product_id);
    const qty = Math.floor(Number(raw.quantity));
    if (!Number.isFinite(qty) || qty <= 0) {
      stockErrors.push({
        product_id: productId,
        reason: 'Quantity must be a positive integer',
      });
      continue;
    }

    const product = getInventoryProductById(productId);
    if (!product) {
      stockErrors.push({
        product_id: productId,
        reason: 'Product not found in database',
      });
      continue;
    }

    if (order_type === 'sale' && product.stock < qty) {
      stockErrors.push({
        product_id: productId,
        nameEn: product.nameEn,
        nameNe: product.nameNe,
        unit: product.unit,
        available: product.stock,
        requested: qty,
        reason: product.stock === 0 ? 'Out of stock' : 'Insufficient stock',
      });
      continue;
    }

    const unitPrice =
      order_type === 'purchase' && raw.price !== undefined && Number(raw.price) >= 0
        ? Number(raw.price)
        : product.price;
    const lineTotal = Math.round(unitPrice * qty * 100) / 100;
    total += lineTotal;

    validItems.push({
      product_id: product.id,
      nameEn: product.nameEn,
      nameNe: product.nameNe,
      unit: product.unit,
      img: product.img,
      available: product.stock,
      quantity: qty,
      price: unitPrice,
      line_total: lineTotal,
    });
  }

  return {
    order_type,
    valid: stockErrors.length === 0 && validItems.length > 0,
    total: Math.round(total * 100) / 100,
    items: validItems,
    stockErrors,
  };
};

/**
 * Creates a sale or purchase order inside an atomic SQLite transaction.
 * - `sale`: decrements stock for every fulfilled item.
 * - `purchase`: increments stock for every purchased item.
 * - `allOrNothing`: if true, rejects the whole order when any item fails stock check.
 */
const createInventoryOrder = ({
  customer_id = null,
  supplier_id = null,
  customerName = '',
  customerPhone = '',
  customerEmail = '',
  customerAddress = '',
  notes = '',
  order_type = 'sale',
  items = [],
  allOrNothing = false,
}) => {
  const safeType = order_type === 'purchase' ? 'purchase' : 'sale';
  const now = new Date().toISOString();

  db.exec('BEGIN IMMEDIATE');
  try {
    const preview = previewInventoryOrder({ order_type: safeType, items });

    if (allOrNothing && preview.stockErrors.length > 0) {
      db.exec('ROLLBACK');
      return {
        order: null,
        stockErrors: preview.stockErrors,
        status: 'failed',
      };
    }

    if (preview.items.length === 0) {
      // Persist failed attempt record for cPanel audit visibility
      const info = db.prepare(`
        INSERT INTO orders (
          order_type, status, customer_id, supplier_id,
          customer_name, customer_phone, customer_email, customer_address, notes, total, date
        ) VALUES (?, 'failed', ?, ?, ?, ?, ?, ?, ?, 0, ?)
      `).run(
        safeType,
        customer_id ? Number(customer_id) : null,
        supplier_id ? Number(supplier_id) : null,
        String(customerName || '').trim(),
        String(customerPhone || '').trim(),
        String(customerEmail || '').trim(),
        String(customerAddress || '').trim(),
        String(notes || '').trim(),
        now,
      );
      db.exec('COMMIT');
      return {
        order: getInventoryOrderById(info.lastInsertRowid),
        stockErrors: preview.stockErrors,
        status: 'failed',
      };
    }

    // Auto-create customer record for guest sales when buyer name is provided
    let resolvedCustomerId = customer_id ? Number(customer_id) : null;
    if (safeType === 'sale' && !resolvedCustomerId && String(customerName || '').trim()) {
      const existingCustomer = customerPhone
        ? db.prepare('SELECT id FROM customers WHERE phone = ? LIMIT 1').get(String(customerPhone).trim())
        : null;
      if (existingCustomer) {
        resolvedCustomerId = existingCustomer.id;
      } else {
        const custInfo = db.prepare(
          'INSERT INTO customers (name, email, phone, address) VALUES (?, ?, ?, ?)',
        ).run(
          String(customerName).trim(),
          String(customerEmail || '').trim(),
          String(customerPhone || '').trim(),
          String(customerAddress || '').trim(),
        );
        resolvedCustomerId = Number(custInfo.lastInsertRowid);
      }
    }

    const status = preview.stockErrors.length > 0 ? 'partial' : 'completed';

    const orderInfo = db.prepare(`
      INSERT INTO orders (
        order_type, status, customer_id, supplier_id,
        customer_name, customer_phone, customer_email, customer_address, notes, total, date
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      safeType,
      status,
      resolvedCustomerId,
      supplier_id ? Number(supplier_id) : null,
      String(customerName || '').trim(),
      String(customerPhone || '').trim(),
      String(customerEmail || '').trim(),
      String(customerAddress || '').trim(),
      String(notes || '').trim(),
      preview.total,
      now,
    );

    const orderId = Number(orderInfo.lastInsertRowid);
    const insertItem = db.prepare(`
      INSERT INTO order_items (order_id, product_id, product_name, unit, quantity, price, line_total)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `);
    const decStock = db.prepare(
      'UPDATE products SET stock = stock - ?, updated_at = ? WHERE id = ? AND stock >= ?',
    );
    const incStockOnly = db.prepare(
      'UPDATE products SET stock = stock + ?, updated_at = ? WHERE id = ?',
    );

    for (const item of preview.items) {
      if (safeType === 'sale') {
        const res = decStock.run(item.quantity, now, item.product_id, item.quantity);
        if (res.changes === 0) {
          throw new Error(`Insufficient stock for ${item.nameEn}`);
        }
      } else {
        // Keep selling price intact on purchase restock
        incStockOnly.run(item.quantity, now, item.product_id);
      }
      insertItem.run(
        orderId,
        item.product_id,
        item.nameEn,
        item.unit,
        item.quantity,
        item.price,
        item.line_total,
      );
    }

    db.exec('COMMIT');
    return {
      order: getInventoryOrderById(orderId),
      stockErrors: preview.stockErrors,
      status,
    };
  } catch (err) {
    try { db.exec('ROLLBACK'); } catch { /* ignore */ }
    throw err;
  }
};

const updateInventoryOrder = (id, data) => {
  const existing = getInventoryOrderById(id);
  if (!existing) return null;
  const allowedStatus = ['completed', 'partial', 'failed'];
  const nextStatus =
    data.status !== undefined && allowedStatus.includes(data.status)
      ? data.status
      : existing.status;

  db.prepare(`
    UPDATE orders SET
      status = ?,
      customer_id = ?,
      supplier_id = ?,
      customer_name = ?,
      customer_phone = ?,
      customer_email = ?,
      customer_address = ?,
      notes = ?,
      total = ?
    WHERE id = ?
  `).run(
    nextStatus,
    data.customer_id !== undefined ? (data.customer_id ? Number(data.customer_id) : null) : existing.customer_id,
    data.supplier_id !== undefined ? (data.supplier_id ? Number(data.supplier_id) : null) : existing.supplier_id,
    data.customer_name !== undefined ? String(data.customer_name).trim() : existing.customer_name,
    data.customer_phone !== undefined ? String(data.customer_phone).trim() : existing.customer_phone,
    data.customer_email !== undefined ? String(data.customer_email).trim() : existing.customer_email,
    data.customer_address !== undefined ? String(data.customer_address).trim() : existing.customer_address,
    data.notes !== undefined ? String(data.notes).trim() : existing.notes,
    data.total !== undefined && Number.isFinite(Number(data.total)) ? Math.max(0, Number(data.total)) : existing.total,
    Number(id),
  );
  return getInventoryOrderById(id);
};

const deleteInventoryOrder = (id, { restoreStock = false } = {}) => {
  const existing = getInventoryOrderById(id);
  if (!existing) return false;

  db.exec('BEGIN IMMEDIATE');
  try {
    if (restoreStock && existing.status !== 'failed' && Array.isArray(existing.items)) {
      const now = new Date().toISOString();
      const incStmt = db.prepare('UPDATE products SET stock = stock + ?, updated_at = ? WHERE id = ?');
      const decStmt = db.prepare('UPDATE products SET stock = MAX(0, stock - ?), updated_at = ? WHERE id = ?');
      for (const item of existing.items) {
        if (!item.product_id) continue;
        if (existing.order_type === 'sale') {
          incStmt.run(item.quantity, now, item.product_id);
        } else {
          decStmt.run(item.quantity, now, item.product_id);
        }
      }
    }
    const changes = db.prepare('DELETE FROM orders WHERE id = ?').run(Number(id)).changes;
    db.exec('COMMIT');
    return changes > 0;
  } catch (err) {
    try { db.exec('ROLLBACK'); } catch { /* ignore */ }
    throw err;
  }
};

// ─── Dashboard Summary (cPanel Overview) ──────────────────────────────────────
const getInventorySummary = () => {
  const prodStats = db.prepare(`
    SELECT
      COUNT(*) AS totalProducts,
      COALESCE(SUM(stock), 0) AS totalUnits,
      COALESCE(SUM(price * stock), 0) AS inventoryValue,
      COALESCE(SUM(CASE WHEN stock = 0 THEN 1 ELSE 0 END), 0) AS outOfStockCount,
      COALESCE(SUM(CASE WHEN stock > 0 AND stock <= 50 THEN 1 ELSE 0 END), 0) AS lowStockCount
    FROM products
  `).get();

  const orderStats = db.prepare(`
    SELECT
      COUNT(*) AS totalOrders,
      COALESCE(SUM(CASE WHEN order_type = 'sale' AND status != 'failed' THEN total ELSE 0 END), 0) AS totalSales,
      COALESCE(SUM(CASE WHEN order_type = 'purchase' AND status != 'failed' THEN total ELSE 0 END), 0) AS totalPurchases,
      COALESCE(SUM(CASE WHEN order_type = 'sale' THEN 1 ELSE 0 END), 0) AS saleCount,
      COALESCE(SUM(CASE WHEN order_type = 'purchase' THEN 1 ELSE 0 END), 0) AS purchaseCount
    FROM orders
  `).get();

  const catCount = db.prepare('SELECT COUNT(*) AS cnt FROM categories').get().cnt;
  const supCount = db.prepare('SELECT COUNT(*) AS cnt FROM suppliers').get().cnt;
  const custCount = db.prepare('SELECT COUNT(*) AS cnt FROM customers').get().cnt;
  const lowStockProducts = db.prepare(`${PRODUCT_SELECT} WHERE p.stock <= 50 ORDER BY p.stock ASC LIMIT 8`).all().map(formatProduct);
  const recentOrders = getInventoryOrders().slice(0, 6);

  return {
    totalProducts: Number(prodStats.totalProducts),
    totalUnits: Number(prodStats.totalUnits),
    inventoryValue: Math.round(Number(prodStats.inventoryValue) * 100) / 100,
    outOfStockCount: Number(prodStats.outOfStockCount),
    lowStockCount: Number(prodStats.lowStockCount),
    totalOrders: Number(orderStats.totalOrders),
    totalSales: Math.round(Number(orderStats.totalSales) * 100) / 100,
    totalPurchases: Math.round(Number(orderStats.totalPurchases) * 100) / 100,
    saleCount: Number(orderStats.saleCount),
    purchaseCount: Number(orderStats.purchaseCount),
    categoriesCount: Number(catCount),
    suppliersCount: Number(supCount),
    customersCount: Number(custCount),
    lowStockProducts,
    recentOrders,
  };
};

// ─── Media Library (tracks uploaded files) ────────────────────────────────────
const getMedia = () =>
  db.prepare('SELECT * FROM media ORDER BY id DESC').all();

const createMedia = ({ url, filename, mime, size_bytes, width, height, uploaded_by }) => {
  const now = new Date().toISOString();
  const info = db.prepare(
    `INSERT INTO media (url, filename, mime, size_bytes, width, height, uploaded_by, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
  ).run(url, filename, mime, size_bytes, width || null, height || null, uploaded_by || null, now);
  return db.prepare('SELECT * FROM media WHERE id = ?').get(info.lastInsertRowid);
};

const deleteMedia = (id) => {
  const row = db.prepare('SELECT url FROM media WHERE id = ?').get(Number(id));
  if (!row) return false;
  const fs = require('fs');
  try {
    const filePath = path.join(UPLOAD_DIR, row.url.split('/').pop());
    if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
  } catch { /* ignore */ }
  db.prepare('DELETE FROM media WHERE id = ?').run(Number(id));
  return true;
};

// ─── Product Images ───────────────────────────────────────────────────────────
const getProductImages = (productId) =>
  db.prepare(`
    SELECT pi.*, m.url, m.filename, m.mime, m.size_bytes, m.width, m.height
    FROM product_images pi
    JOIN media m ON m.id = pi.media_id
    WHERE pi.product_id = ?
    ORDER BY pi.sort_order ASC, pi.id ASC
  `).all(Number(productId));

const addProductImage = (productId, mediaId, sortOrder, isPrimary) => {
  const now = new Date().toISOString();
  // If marking primary, unset any existing primary for this product.
  if (isPrimary) {
    db.prepare('UPDATE product_images SET is_primary = 0 WHERE product_id = ?').run(Number(productId));
  }
  const info = db.prepare(
    `INSERT INTO product_images (product_id, media_id, sort_order, is_primary, created_at)
     VALUES (?, ?, ?, ?, ?)`,
  ).run(Number(productId), Number(mediaId), sortOrder !== undefined ? Number(sortOrder) : 0, isPrimary ? 1 : 0, now);
  return db.prepare('SELECT * FROM product_images WHERE id = ?').get(info.lastInsertRowid);
};

const updateProductImage = (imageId, data) => {
  const existing = db.prepare('SELECT * FROM product_images WHERE id = ?').get(Number(imageId));
  if (!existing) return null;
  const now = new Date().toISOString();
  if (data.isPrimary) {
    db.prepare('UPDATE product_images SET is_primary = 0 WHERE product_id = ?').run(existing.product_id);
  }
  db.prepare(
    `UPDATE product_images SET
      sort_order = ?, is_primary = ?
     WHERE id = ?`,
  ).run(
    data.sortOrder !== undefined ? Number(data.sortOrder) : existing.sort_order,
    data.isPrimary !== undefined ? (data.isPrimary ? 1 : 0) : existing.is_primary,
    Number(imageId),
  );
  return db.prepare('SELECT * FROM product_images WHERE id = ?').get(Number(imageId));
};

const deleteProductImage = (imageId) => {
  const row = db.prepare('SELECT media_id FROM product_images WHERE id = ?').get(Number(imageId));
  if (!row) return false;
  db.prepare('DELETE FROM product_images WHERE id = ?').run(Number(imageId));
  // Also remove the media file if no other product references it.
  const refs = db.prepare('SELECT COUNT(*) AS c FROM product_images WHERE media_id = ?').get(row.media_id).c;
  if (refs === 0) {
    deleteMedia(row.media_id);
  }
  return true;
};

const setProductImagePrimary = (imageId) => {
  const row = db.prepare('SELECT product_id FROM product_images WHERE id = ?').get(Number(imageId));
  if (!row) return false;
  db.prepare('UPDATE product_images SET is_primary = 0 WHERE product_id = ?').run(row.product_id);
  db.prepare('UPDATE product_images SET is_primary = 1 WHERE id = ?').run(Number(imageId));
  return db.prepare('SELECT * FROM product_images WHERE id = ?').get(Number(imageId));
};

// ─── Team Members ─────────────────────────────────────────────────────────────
const getTeamMembers = () =>
  db.prepare('SELECT * FROM team_members ORDER BY sort_order ASC, id ASC').all();

const createTeamMember = (data) => {
  const now = new Date().toISOString();
  const info = db.prepare(
    `INSERT INTO team_members (name_en, name_ne, role_en, role_ne, dept_en, dept_ne, photo_media_id, phone, email, sort_order, is_visible, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
  ).run(
    data.nameEn || '', data.nameNe || '', data.roleEn || '', data.roleNe || '',
    data.deptEn || '', data.deptNe || '', data.photoMediaId || null,
    data.phone || '', data.email || '',
    data.sortOrder !== undefined ? Number(data.sortOrder) : 0,
    data.isVisible !== undefined ? (data.isVisible ? 1 : 0) : 1,
    now,
  );
  return db.prepare('SELECT * FROM team_members WHERE id = ?').get(info.lastInsertRowid);
};

const updateTeamMember = (id, data) => {
  const existing = db.prepare('SELECT * FROM team_members WHERE id = ?').get(Number(id));
  if (!existing) return null;
  const now = new Date().toISOString();
  db.prepare(
    `UPDATE team_members SET
      name_en = ?, name_ne = ?, role_en = ?, role_ne = ?, dept_en = ?, dept_ne = ?,
      photo_media_id = ?, phone = ?, email = ?, sort_order = ?, is_visible = ?
     WHERE id = ?`,
  ).run(
    data.nameEn !== undefined ? String(data.nameEn) : existing.name_en,
    data.nameNe !== undefined ? String(data.nameNe) : existing.name_ne,
    data.roleEn !== undefined ? String(data.roleEn) : existing.role_en,
    data.roleNe !== undefined ? String(data.roleNe) : existing.role_ne,
    data.deptEn !== undefined ? String(data.deptEn) : existing.dept_en,
    data.deptNe !== undefined ? String(data.deptNe) : existing.dept_ne,
    data.photoMediaId !== undefined ? (data.photoMediaId ? Number(data.photoMediaId) : null) : existing.photo_media_id,
    data.phone !== undefined ? String(data.phone) : existing.phone,
    data.email !== undefined ? String(data.email) : existing.email,
    data.sortOrder !== undefined ? Number(data.sortOrder) : existing.sort_order,
    data.isVisible !== undefined ? (data.isVisible ? 1 : 0) : existing.is_visible,
    Number(id),
  );
  return db.prepare('SELECT * FROM team_members WHERE id = ?').get(Number(id));
};

const deleteTeamMember = (id) =>
  db.prepare('DELETE FROM team_members WHERE id = ?').run(Number(id)).changes > 0;

const reorderTeamMembers = (orderedIds) => {
  db.exec('BEGIN IMMEDIATE');
  try {
    orderedIds.forEach((id, idx) => {
      db.prepare('UPDATE team_members SET sort_order = ? WHERE id = ?').run(idx, Number(id));
    });
    db.exec('COMMIT');
  } catch (err) {
    try { db.exec('ROLLBACK'); } catch { /* ignore */ }
    throw err;
  }
  return getTeamMembers();
};

// ─── Website Site Settings (logo, owner, branding) ──────────────────────────
const getSiteSettings = () => {
  const row = db.prepare('SELECT * FROM site_settings WHERE id = 1').get() || null;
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
    ownerBiography: safeParseJson(row.owner_biography_json),
    ownerQuotes: safeParseJson(row.owner_quotes_json),
    ownerMissionPoints: safeParseJson(row.owner_mission_points_json),
    ownerKpis: safeParseJson(row.owner_kpis_json),
    updatedAt: row.updated_at,
  };
};

const updateSiteSettings = (data) => {
  const existing = getSiteSettings();
  const now = new Date().toISOString();
  const next = {
    siteNameEn: data.siteNameEn !== undefined ? String(data.siteNameEn).trim() : existing?.siteNameEn ?? '',
    siteNameNe: data.siteNameNe !== undefined ? String(data.siteNameNe).trim() : existing?.siteNameNe ?? '',
    taglineEn: data.taglineEn !== undefined ? String(data.taglineEn).trim() : existing?.taglineEn ?? '',
    taglineNe: data.taglineNe !== undefined ? String(data.taglineNe).trim() : existing?.taglineNe ?? '',
    logoUrl: data.logoUrl !== undefined ? String(data.logoUrl).trim() : existing?.logoUrl ?? '',
    ownerNameEn: data.ownerNameEn !== undefined ? String(data.ownerNameEn).trim() : existing?.ownerNameEn ?? '',
    ownerNameNe: data.ownerNameNe !== undefined ? String(data.ownerNameNe).trim() : existing?.ownerNameNe ?? '',
    ownerRoleEn: data.ownerRoleEn !== undefined ? String(data.ownerRoleEn).trim() : existing?.ownerRoleEn ?? '',
    ownerRoleNe: data.ownerRoleNe !== undefined ? String(data.ownerRoleNe).trim() : existing?.ownerRoleNe ?? '',
    ownerImageUrl: data.ownerImageUrl !== undefined ? String(data.ownerImageUrl).trim() : existing?.ownerImageUrl ?? '',
    ownerHometownEn: data.ownerHometownEn !== undefined ? String(data.ownerHometownEn).trim() : existing?.ownerHometownEn ?? '',
    ownerHometownNe: data.ownerHometownNe !== undefined ? String(data.ownerHometownNe).trim() : existing?.ownerHometownNe ?? '',
    ownerHandle: data.ownerHandle !== undefined ? String(data.ownerHandle).trim() : existing?.ownerHandle ?? '',
    ownerWebsite: data.ownerWebsite !== undefined ? String(data.ownerWebsite).trim() : existing?.ownerWebsite ?? '',
    ownerPhone: data.ownerPhone !== undefined ? String(data.ownerPhone).trim() : existing?.ownerPhone ?? '',
    ownerEmail: data.ownerEmail !== undefined ? String(data.ownerEmail).trim() : existing?.ownerEmail ?? '',
    ownerSummaryEn: data.ownerSummaryEn !== undefined ? String(data.ownerSummaryEn).trim() : existing?.ownerSummaryEn ?? '',
    ownerSummaryNe: data.ownerSummaryNe !== undefined ? String(data.ownerSummaryNe).trim() : existing?.ownerSummaryNe ?? '',
    ownerBiography: data.ownerBiography !== undefined ? JSON.stringify(data.ownerBiography) : existing?.ownerBiography ? JSON.stringify(existing.ownerBiography) : '[]',
    ownerQuotes: data.ownerQuotes !== undefined ? JSON.stringify(data.ownerQuotes) : existing?.ownerQuotes ? JSON.stringify(existing.ownerQuotes) : '[]',
    ownerMissionPoints: data.ownerMissionPoints !== undefined ? JSON.stringify(data.ownerMissionPoints) : existing?.ownerMissionPoints ? JSON.stringify(existing.ownerMissionPoints) : '[]',
    ownerKpis: data.ownerKpis !== undefined ? JSON.stringify(data.ownerKpis) : existing?.ownerKpis ? JSON.stringify(existing.ownerKpis) : '[]',
  };
  db.prepare(`
    INSERT INTO site_settings (
      id, site_name_en, site_name_ne, tagline_en, tagline_ne, logo_url,
      owner_name_en, owner_name_ne, owner_role_en, owner_role_ne, owner_image_url,
      owner_hometown_en, owner_hometown_ne, owner_handle, owner_website,
      owner_phone, owner_email, owner_summary_en, owner_summary_ne,
      owner_biography_json, owner_quotes_json, owner_mission_points_json, owner_kpis_json, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    ON CONFLICT(id) DO UPDATE SET
      site_name_en = excluded.site_name_en,
      site_name_ne = excluded.site_name_ne,
      tagline_en = excluded.tagline_en,
      tagline_ne = excluded.tagline_ne,
      logo_url = excluded.logo_url,
      owner_name_en = excluded.owner_name_en,
      owner_name_ne = excluded.owner_name_ne,
      owner_role_en = excluded.owner_role_en,
      owner_role_ne = excluded.owner_role_ne,
      owner_image_url = excluded.owner_image_url,
      owner_hometown_en = excluded.owner_hometown_en,
      owner_hometown_ne = excluded.owner_hometown_ne,
      owner_handle = excluded.owner_handle,
      owner_website = excluded.owner_website,
      owner_phone = excluded.owner_phone,
      owner_email = excluded.owner_email,
      owner_summary_en = excluded.owner_summary_en,
      owner_summary_ne = excluded.owner_summary_ne,
      owner_biography_json = excluded.owner_biography_json,
      owner_quotes_json = excluded.owner_quotes_json,
      owner_mission_points_json = excluded.owner_mission_points_json,
      owner_kpis_json = excluded.owner_kpis_json,
      updated_at = excluded.updated_at
  `).run(
    1,
    next.siteNameEn, next.siteNameNe, next.taglineEn, next.taglineNe, next.logoUrl,
    next.ownerNameEn, next.ownerNameNe, next.ownerRoleEn, next.ownerRoleNe, next.ownerImageUrl,
    next.ownerHometownEn, next.ownerHometownNe, next.ownerHandle, next.ownerWebsite,
    next.ownerPhone, next.ownerEmail, next.ownerSummaryEn, next.ownerSummaryNe,
    next.ownerBiography, next.ownerQuotes, next.ownerMissionPoints, next.ownerKpis, now,
  );
  return getSiteSettings();
};

module.exports = {
  db,
  DB_PATH,
  getCategories,
  getCategoryById,
  createCategory,
  updateCategory,
  deleteCategory,
  getSuppliers,
  getSupplierById,
  createSupplier,
  updateSupplier,
  deleteSupplier,
  getInventoryCustomers,
  getInventoryCustomerById,
  createInventoryCustomer,
  updateInventoryCustomer,
  deleteInventoryCustomer,
  getInventoryProducts,
  getInventoryProductById,
  createInventoryProduct,
  updateInventoryProduct,
  deleteInventoryProduct,
  getProductReviews,
  addProductReview,
  getInventoryOrders,
  getInventoryOrderById,
  previewInventoryOrder,
  createInventoryOrder,
  updateInventoryOrder,
  deleteInventoryOrder,
  getInventorySummary,
  getSiteSettings,
  updateSiteSettings,
  getMedia,
  createMedia,
  deleteMedia,
  getTeamMembers,
  createTeamMember,
  updateTeamMember,
  deleteTeamMember,
  reorderTeamMembers,
  getProductImages,
  addProductImage,
  updateProductImage,
  deleteProductImage,
  setProductImagePrimary,
  UPLOAD_DIR,
};
