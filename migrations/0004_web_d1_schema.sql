-- Migration 0002: Dhakal Traders & Suppliers full schema for Cloudflare D1
-- Safe & idempotent: uses CREATE TABLE IF NOT EXISTS so existing production data is preserved.

CREATE TABLE IF NOT EXISTS web_users (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,
  password TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT 'staff',
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS web_tasks (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id TEXT NOT NULL,
  title TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  is_completed INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  FOREIGN KEY (user_id) REFERENCES web_users(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS web_categories (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  slug TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL UNIQUE,
  nameNe TEXT NOT NULL DEFAULT '',
  description TEXT NOT NULL DEFAULT ''
);

CREATE TABLE IF NOT EXISTS web_suppliers (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  contact_email TEXT NOT NULL DEFAULT '',
  phone TEXT NOT NULL DEFAULT '',
  address TEXT NOT NULL DEFAULT ''
);

CREATE TABLE IF NOT EXISTS web_customers (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  email TEXT NOT NULL DEFAULT '',
  phone TEXT NOT NULL DEFAULT '',
  address TEXT NOT NULL DEFAULT ''
);

CREATE TABLE IF NOT EXISTS web_media (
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

CREATE TABLE IF NOT EXISTS web_products (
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
  href TEXT NOT NULL DEFAULT '#web_products',
  updated_at TEXT NOT NULL DEFAULT (datetime('now')),
  sku TEXT NOT NULL DEFAULT '',
  mrp REAL NOT NULL DEFAULT 0,
  origin TEXT NOT NULL DEFAULT '',
  rating REAL NOT NULL DEFAULT 4.8,
  review_count INTEGER NOT NULL DEFAULT 0,
  delivery_note TEXT NOT NULL DEFAULT '',
  warranty_badge TEXT NOT NULL DEFAULT '',
  images_json TEXT NOT NULL DEFAULT '[]',
  variants_json TEXT NOT NULL DEFAULT '[]',
  highlights_json TEXT NOT NULL DEFAULT '[]',
  specs_json TEXT NOT NULL DEFAULT '[]',
  overview_en TEXT NOT NULL DEFAULT '',
  overview_ne TEXT NOT NULL DEFAULT '',
  FOREIGN KEY (category_id) REFERENCES web_categories(id) ON DELETE RESTRICT,
  FOREIGN KEY (supplier_id) REFERENCES web_suppliers(id) ON DELETE SET NULL
);

CREATE TABLE IF NOT EXISTS web_product_reviews (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  product_id INTEGER NOT NULL,
  author_name TEXT NOT NULL,
  rating INTEGER NOT NULL CHECK(rating >= 1 AND rating <= 5),
  comment TEXT NOT NULL DEFAULT '',
  created_at TEXT NOT NULL,
  FOREIGN KEY (product_id) REFERENCES web_products(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS web_orders (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  order_type TEXT NOT NULL CHECK(order_type IN ('sale', 'purchase')),
  status TEXT NOT NULL DEFAULT 'completed' CHECK(status IN ('completed', 'partial', 'pending', 'failed')),
  customer_id INTEGER,
  supplier_id INTEGER,
  customer_name TEXT NOT NULL DEFAULT '',
  customer_phone TEXT NOT NULL DEFAULT '',
  customer_email TEXT NOT NULL DEFAULT '',
  customer_address TEXT NOT NULL DEFAULT '',
  notes TEXT NOT NULL DEFAULT '',
  total REAL NOT NULL DEFAULT 0,
  date TEXT NOT NULL,
  FOREIGN KEY (customer_id) REFERENCES web_customers(id) ON DELETE SET NULL,
  FOREIGN KEY (supplier_id) REFERENCES web_suppliers(id) ON DELETE SET NULL
);

CREATE TABLE IF NOT EXISTS web_order_items (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  order_id INTEGER NOT NULL,
  product_id INTEGER,
  product_name TEXT NOT NULL,
  unit TEXT NOT NULL DEFAULT 'kg',
  quantity INTEGER NOT NULL,
  price REAL NOT NULL,
  line_total REAL NOT NULL,
  FOREIGN KEY (order_id) REFERENCES web_orders(id) ON DELETE CASCADE,
  FOREIGN KEY (product_id) REFERENCES web_products(id) ON DELETE SET NULL
);

CREATE TABLE IF NOT EXISTS web_site_settings (
  id INTEGER PRIMARY KEY CHECK(id = 1),
  site_name_en TEXT NOT NULL DEFAULT 'Dhakal Traders & Suppliers',
  site_name_ne TEXT NOT NULL DEFAULT 'ढकाल ट्रेडर्स एण्ड सप्लायर्स',
  tagline_en TEXT NOT NULL DEFAULT '',
  tagline_ne TEXT NOT NULL DEFAULT '',
  logo_url TEXT NOT NULL DEFAULT '',
  owner_name_en TEXT NOT NULL DEFAULT 'Dipak Sharma',
  owner_name_ne TEXT NOT NULL DEFAULT 'दिपक शर्मा',
  owner_role_en TEXT NOT NULL DEFAULT 'Founder & Chairman',
  owner_role_ne TEXT NOT NULL DEFAULT 'संस्थापक तथा अध्यक्ष',
  owner_image_url TEXT NOT NULL DEFAULT '',
  owner_phone TEXT NOT NULL DEFAULT '+977-9857823400',
  owner_email TEXT NOT NULL DEFAULT 'dipak.sharma@dhakaltradersandsuppliers.com.np',
  owner_summary_en TEXT NOT NULL DEFAULT '',
  owner_summary_ne TEXT NOT NULL DEFAULT '',
  owner_hometown_en TEXT NOT NULL DEFAULT 'Bagchaur-9, Bathan, Salyan',
  owner_hometown_ne TEXT NOT NULL DEFAULT 'बागचौर–९, बथान, सल्यान',
  owner_handle TEXT NOT NULL DEFAULT '@dipaksharma',
  owner_website TEXT NOT NULL DEFAULT 'https://dhakaltradersandsuppliers.com.np',
  owner_biography_json TEXT NOT NULL DEFAULT '[]',
  owner_quotes_json TEXT NOT NULL DEFAULT '[]',
  owner_mission_points_json TEXT NOT NULL DEFAULT '[]',
  owner_kpis_json TEXT NOT NULL DEFAULT '[]',
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS web_team_members (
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
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS web_website_contacts (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  email TEXT NOT NULL DEFAULT '',
  phone TEXT NOT NULL DEFAULT '',
  subject TEXT NOT NULL DEFAULT '',
  message TEXT NOT NULL DEFAULT '',
  status TEXT NOT NULL DEFAULT 'pending' CHECK(status IN ('pending', 'contacted', 'resolved')),
  createdAt TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS web_website_inquiries (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  productName TEXT NOT NULL,
  qty INTEGER NOT NULL DEFAULT 1,
  customerName TEXT NOT NULL,
  customerPhone TEXT NOT NULL,
  customerEmail TEXT NOT NULL DEFAULT '',
  address TEXT NOT NULL DEFAULT '',
  note TEXT NOT NULL DEFAULT '',
  status TEXT NOT NULL DEFAULT 'pending' CHECK(status IN ('pending', 'contacted', 'converted', 'closed')),
  createdAt TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS web_blog_articles (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  slug TEXT NOT NULL UNIQUE,
  cat TEXT NOT NULL DEFAULT 'harvest' CHECK(cat IN ('harvest', 'events', 'notices')),
  featured INTEGER NOT NULL DEFAULT 0,
  studio_bg INTEGER NOT NULL DEFAULT 0,
  date_label TEXT NOT NULL DEFAULT '',
  read_time_ne TEXT NOT NULL DEFAULT '३ मिनेट पढाइ',
  read_time_en TEXT NOT NULL DEFAULT '3 min read',
  tag_ne TEXT NOT NULL DEFAULT '',
  tag_en TEXT NOT NULL DEFAULT '',
  title_ne TEXT NOT NULL,
  title_en TEXT NOT NULL DEFAULT '',
  excerpt_ne TEXT NOT NULL DEFAULT '',
  excerpt_en TEXT NOT NULL DEFAULT '',
  caption_ne TEXT NOT NULL DEFAULT '',
  caption_en TEXT NOT NULL DEFAULT '',
  img TEXT NOT NULL DEFAULT '/images/timur-fresh-branch.jpg',
  gallery_json TEXT NOT NULL DEFAULT '[]',
  body_ne TEXT NOT NULL DEFAULT '',
  body_en TEXT NOT NULL DEFAULT '',
  published INTEGER NOT NULL DEFAULT 1,
  sort_order INTEGER NOT NULL DEFAULT 0,
  updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS web_seo_settings (
  id INTEGER PRIMARY KEY CHECK (id = 1),
  site_title TEXT NOT NULL,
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

CREATE TABLE IF NOT EXISTS web_seo_keywords (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  keyword TEXT NOT NULL UNIQUE,
  lang TEXT NOT NULL DEFAULT 'both' CHECK (lang IN ('en', 'ne', 'both')),
  group_name TEXT NOT NULL DEFAULT 'brand',
  weight INTEGER NOT NULL DEFAULT 5,
  active INTEGER NOT NULL DEFAULT 1,
  sort_order INTEGER NOT NULL DEFAULT 0,
  updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS web_crm_tags (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL UNIQUE,
  color TEXT NOT NULL DEFAULT '#00b4d8'
);

CREATE TABLE IF NOT EXISTS web_crm_customer_tags (
  customer_id INTEGER NOT NULL,
  tag_id INTEGER NOT NULL,
  PRIMARY KEY (customer_id, tag_id),
  FOREIGN KEY (customer_id) REFERENCES web_customers(id) ON DELETE CASCADE,
  FOREIGN KEY (tag_id) REFERENCES web_crm_tags(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS web_crm_deals (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  title TEXT NOT NULL,
  customer_id INTEGER,
  customer_name TEXT NOT NULL DEFAULT '',
  customer_phone TEXT NOT NULL DEFAULT '',
  product_id INTEGER,
  quantity INTEGER NOT NULL DEFAULT 1,
  value REAL NOT NULL DEFAULT 0,
  stage TEXT NOT NULL DEFAULT 'lead' CHECK(stage IN ('lead', 'quoted', 'negotiation', 'won', 'lost')),
  source TEXT NOT NULL DEFAULT 'website',
  order_id INTEGER,
  expected_close TEXT NOT NULL DEFAULT '',
  notes TEXT NOT NULL DEFAULT '',
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS web_crm_quick_replies (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  title TEXT NOT NULL,
  category TEXT NOT NULL DEFAULT 'general',
  body TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS web_crm_webhooks (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  url TEXT NOT NULL,
  events TEXT NOT NULL DEFAULT 'order.created,deal.won,stock.low',
  active INTEGER NOT NULL DEFAULT 1,
  created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS web_crm_conversations (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  customer_id INTEGER,
  contact_name TEXT NOT NULL,
  contact_phone TEXT NOT NULL DEFAULT '',
  channel TEXT NOT NULL DEFAULT 'whatsapp',
  status TEXT NOT NULL DEFAULT 'open' CHECK(status IN ('open', 'pending', 'resolved')),
  assigned_to TEXT NOT NULL DEFAULT 'Admin',
  unread_count INTEGER NOT NULL DEFAULT 0,
  last_message TEXT NOT NULL DEFAULT '',
  updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS web_crm_messages (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  conversation_id INTEGER NOT NULL,
  direction TEXT NOT NULL CHECK(direction IN ('inbound', 'outbound')),
  body TEXT NOT NULL,
  created_at TEXT NOT NULL,
  FOREIGN KEY (conversation_id) REFERENCES web_crm_conversations(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS web_crm_broadcasts (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  title TEXT NOT NULL,
  tag_name TEXT NOT NULL DEFAULT 'All Customers',
  message TEXT NOT NULL,
  recipient_count INTEGER NOT NULL DEFAULT 0,
  status TEXT NOT NULL DEFAULT 'sent',
  created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS web_crm_automations (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  trigger_event TEXT NOT NULL,
  action_type TEXT NOT NULL,
  config_json TEXT NOT NULL DEFAULT '{}',
  active INTEGER NOT NULL DEFAULT 1,
  runs_count INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS web_crm_notifications (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  kind TEXT NOT NULL DEFAULT 'info',
  title TEXT NOT NULL,
  message TEXT NOT NULL DEFAULT '',
  is_read INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS web_crm_activities (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  entity_type TEXT NOT NULL,
  entity_id TEXT NOT NULL DEFAULT '',
  kind TEXT NOT NULL DEFAULT 'event',
  title TEXT NOT NULL,
  detail TEXT NOT NULL DEFAULT '',
  created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS web_wa_templates (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL UNIQUE,
  language TEXT NOT NULL DEFAULT 'ne',
  category TEXT NOT NULL DEFAULT 'UTILITY' CHECK(category IN ('MARKETING', 'UTILITY', 'AUTHENTICATION')),
  status TEXT NOT NULL DEFAULT 'pending' CHECK(status IN ('approved', 'pending', 'rejected')),
  header_type TEXT NOT NULL DEFAULT 'none' CHECK(header_type IN ('none', 'text', 'image', 'video', 'document')),
  header_text TEXT NOT NULL DEFAULT '',
  body_text TEXT NOT NULL,
  footer_text TEXT NOT NULL DEFAULT '',
  quality_score TEXT NOT NULL DEFAULT 'GREEN',
  updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS web_wa_flows (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  trigger_keyword TEXT NOT NULL DEFAULT '',
  status TEXT NOT NULL DEFAULT 'active' CHECK(status IN ('active', 'paused', 'draft')),
  steps_json TEXT NOT NULL DEFAULT '[]',
  run_count INTEGER NOT NULL DEFAULT 0,
  updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS web_ai_knowledge_docs (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  title TEXT NOT NULL,
  category TEXT NOT NULL DEFAULT 'general',
  content TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_products_category_id ON web_products(category_id);
CREATE INDEX IF NOT EXISTS idx_blog_slug ON web_blog_articles(slug);
CREATE INDEX IF NOT EXISTS idx_seo_keywords_active ON web_seo_keywords(active, weight DESC);
CREATE INDEX IF NOT EXISTS idx_orders_date ON web_orders(date DESC);
CREATE INDEX IF NOT EXISTS idx_contacts_id ON web_website_contacts(id DESC);
CREATE INDEX IF NOT EXISTS idx_inquiries_id ON web_website_inquiries(id DESC);
