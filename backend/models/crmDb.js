const { db } = require('./inventoryDb');
const bcrypt = require('bcryptjs');

// ─── Persist Users, Tasks, Contacts & Inquiries (fixes 401 on restart!) ───────
db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    email TEXT NOT NULL UNIQUE,
    password TEXT NOT NULL,
    role TEXT NOT NULL DEFAULT 'staff',
    createdAt TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS tasks (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    userId TEXT NOT NULL,
    title TEXT NOT NULL,
    description TEXT NOT NULL DEFAULT '',
    completed INTEGER NOT NULL DEFAULT 0,
    createdAt TEXT NOT NULL,
    FOREIGN KEY (userId) REFERENCES users(id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS website_contacts (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    email TEXT NOT NULL DEFAULT '',
    phone TEXT NOT NULL DEFAULT '',
    subject TEXT NOT NULL DEFAULT '',
    message TEXT NOT NULL DEFAULT '',
    status TEXT NOT NULL DEFAULT 'pending' CHECK(status IN ('pending', 'contacted', 'resolved')),
    createdAt TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS website_inquiries (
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

  -- ─── CRM Tables (ported from D:\\inventory_management-main\\CRM / wacrm) ──
  CREATE TABLE IF NOT EXISTS crm_tags (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL UNIQUE,
    color TEXT NOT NULL DEFAULT '#00b4d8'
  );

  CREATE TABLE IF NOT EXISTS crm_customer_tags (
    customer_id INTEGER NOT NULL,
    tag_id INTEGER NOT NULL,
    PRIMARY KEY (customer_id, tag_id),
    FOREIGN KEY (customer_id) REFERENCES customers(id) ON DELETE CASCADE,
    FOREIGN KEY (tag_id) REFERENCES crm_tags(id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS crm_deals (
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
    updated_at TEXT NOT NULL,
    FOREIGN KEY (customer_id) REFERENCES customers(id) ON DELETE SET NULL,
    FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE SET NULL,
    FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE SET NULL
  );

  CREATE TABLE IF NOT EXISTS crm_quick_replies (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    category TEXT NOT NULL DEFAULT 'general',
    body TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS crm_notifications (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    kind TEXT NOT NULL DEFAULT 'info',
    title TEXT NOT NULL,
    message TEXT NOT NULL DEFAULT '',
    is_read INTEGER NOT NULL DEFAULT 0,
    created_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS crm_activities (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    entity_type TEXT NOT NULL,
    entity_id TEXT NOT NULL DEFAULT '',
    kind TEXT NOT NULL DEFAULT 'event',
    title TEXT NOT NULL,
    detail TEXT NOT NULL DEFAULT '',
    created_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS crm_webhooks (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    url TEXT NOT NULL,
    events TEXT NOT NULL DEFAULT 'order.created,deal.won,stock.low',
    active INTEGER NOT NULL DEFAULT 1,
    created_at TEXT NOT NULL
  );
`);

// Migration: add status column to existing contacts & inquiries tables.
try {
  const ccols = db.prepare('PRAGMA table_info(website_contacts)').all().map((c) => c.name);
  if (!ccols.includes('status')) {
    db.prepare(
      `ALTER TABLE website_contacts ADD COLUMN status TEXT NOT NULL DEFAULT 'pending' CHECK(status IN ('pending','contacted','resolved'))`,
    ).run();
  }
} catch { /* ignore on fresh DBs */ }

try {
  const cols = db.prepare('PRAGMA table_info(website_inquiries)').all().map((c) => c.name);
  if (!cols.includes('status')) {
    db.prepare(
      `ALTER TABLE website_inquiries ADD COLUMN status TEXT NOT NULL DEFAULT 'pending' CHECK(status IN ('pending','contacted','converted','closed'))`,
    ).run();
  }
} catch { /* ignore on fresh DBs */ }

try {
  const ucols = db.prepare('PRAGMA table_info(users)').all().map((c) => c.name);
  if (!ucols.includes('role')) {
    db.prepare(`ALTER TABLE users ADD COLUMN role TEXT NOT NULL DEFAULT 'staff'`).run();
  }
} catch { /* ignore on fresh DBs */ }

function seedCrmDefaults() {
  if (db.prepare('SELECT COUNT(*) AS cnt FROM crm_tags').get().cnt === 0) {
    const ins = db.prepare('INSERT INTO crm_tags (name, color) VALUES (?, ?)');
    for (const [name, color] of [
      ['Wholesale', '#003371'],
      ['VIP Buyer', '#00b4d8'],
      ['Farmer', '#16a34a'],
      ['Retail', '#7c3aed'],
      ['Timur Buyer', '#d97706'],
    ]) ins.run(name, color);
  }

  if (db.prepare('SELECT COUNT(*) AS cnt FROM crm_quick_replies').get().cnt === 0) {
    const ins = db.prepare('INSERT INTO crm_quick_replies (title, category, body) VALUES (?, ?, ?)');
    for (const [title, category, body] of [
      ['Order Confirmation', 'orders', 'Namaste! Your order from Dhakal Traders & Suppliers has been confirmed. We will notify you upon dispatch from Bagchaur, Salyan.'],
      ['Timur Wholesale Quote', 'sales', 'Namaste! Pure graded Salyani Timur (Zanthoxylum armatum) is available at Rs. 1,200/kg for wholesale orders. How many kg do you require?'],
      ['Stock Available', 'inventory', 'Good news! The item you inquired about is currently in stock at our Bagchaur hub and ready for immediate dispatch.'],
      ['Payment Reminder', 'billing', 'Namaste! Friendly reminder regarding your pending balance with Dhakal Traders & Suppliers. Thank you for your continued trust.'],
      ['Delivery Dispatch', 'logistics', 'Your shipment from Dhakal Traders & Suppliers has been dispatched. Call +977-9857823400 for transport tracking details.'],
    ]) ins.run(title, category, body);
  }

  if (db.prepare('SELECT COUNT(*) AS cnt FROM crm_deals').get().cnt === 0) {
    const now = new Date().toISOString();
    const ins = db.prepare(`
      INSERT INTO crm_deals (
        title, customer_name, customer_phone, product_id, quantity, value, stage, source, notes, created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    ins.run('Kathmandu Spice House — Timur Bulk', 'Ramesh Shrestha', '9851122334', 2, 100, 120000, 'negotiation', 'whatsapp', 'Asking for 100 kg graded Salyani Timur batch.', now, now);
    ins.run('Butwal Agro Mart — Fresh Ginger', 'Sita Gurung', '9847001122', 3, 200, 24000, 'quoted', 'website', 'Sent seasonal wholesale rate card.', now, now);
    ins.run('Nepalgunj Herbal Store — Mixed Herbs', 'Hari Thapa', '9804556677', 1, 50, 42500, 'lead', 'phone', 'Follow up on dried herb availability.', now, now);
  }
}

seedCrmDefaults();

// ─── Users (persisted) ────────────────────────────────────────────────────────
const findUserByEmail = (email) =>
  db.prepare('SELECT * FROM users WHERE email = ?').get(String(email || '').trim()) || null;

const findUserById = (id) =>
  db.prepare('SELECT * FROM users WHERE id = ?').get(String(id)) || null;

const createUser = (user) => {
  db.prepare(
    'INSERT INTO users (id, name, email, password, role, createdAt) VALUES (?, ?, ?, ?, ?, ?)',
  ).run(
    String(user.id),
    String(user.name),
    String(user.email),
    String(user.password),
    String(user.role || 'staff'),
    user.createdAt || new Date().toISOString(),
  );
  return findUserById(user.id);
};

const updateUser = (id, updates) => {
  const existing = findUserById(id);
  if (!existing) return null;
  db.prepare('UPDATE users SET name = ?, email = ?, role = ? WHERE id = ?').run(
    updates.name !== undefined ? String(updates.name) : existing.name,
    updates.email !== undefined ? String(updates.email) : existing.email,
    updates.role !== undefined ? String(updates.role) : existing.role,
    String(id),
  );
  return findUserById(id);
};

// ─── Tasks (persisted) ────────────────────────────────────────────────────────
const formatTask = (row) => (row ? { ...row, completed: Boolean(row.completed) } : null);

const getTasksByUser = (userId) =>
  db.prepare('SELECT * FROM tasks WHERE userId = ? ORDER BY id DESC').all(String(userId)).map(formatTask);

const createTask = (task) => {
  const info = db.prepare(
    'INSERT INTO tasks (userId, title, description, completed, createdAt) VALUES (?, ?, ?, ?, ?)',
  ).run(
    String(task.userId),
    String(task.title),
    String(task.description || ''),
    task.completed ? 1 : 0,
    task.createdAt || new Date().toISOString(),
  );
  return formatTask(db.prepare('SELECT * FROM tasks WHERE id = ?').get(info.lastInsertRowid));
};

const updateTask = (id, userId, updates) => {
  const existing = db.prepare('SELECT * FROM tasks WHERE id = ? AND userId = ?').get(Number(id), String(userId));
  if (!existing) return null;
  db.prepare('UPDATE tasks SET title = ?, description = ?, completed = ? WHERE id = ? AND userId = ?').run(
    updates.title !== undefined ? String(updates.title) : existing.title,
    updates.description !== undefined ? String(updates.description) : existing.description,
    updates.completed !== undefined ? (updates.completed ? 1 : 0) : existing.completed,
    Number(id),
    String(userId),
  );
  return formatTask(db.prepare('SELECT * FROM tasks WHERE id = ?').get(Number(id)));
};

const deleteTask = (id, userId) =>
  db.prepare('DELETE FROM tasks WHERE id = ? AND userId = ?').run(Number(id), String(userId)).changes > 0;

// ─── Activities & Notifications Helpers ───────────────────────────────────────
const logActivity = ({ entity_type, entity_id = '', kind = 'event', title, detail = '' }) => {
  const now = new Date().toISOString();
  const info = db.prepare(
    'INSERT INTO crm_activities (entity_type, entity_id, kind, title, detail, created_at) VALUES (?, ?, ?, ?, ?, ?)',
  ).run(String(entity_type), String(entity_id), String(kind), String(title), String(detail), now);
  return db.prepare('SELECT * FROM crm_activities WHERE id = ?').get(info.lastInsertRowid);
};

const getActivities = (limit = 25) =>
  db.prepare('SELECT * FROM crm_activities ORDER BY id DESC LIMIT ?').all(Number(limit));

const createNotification = ({ kind = 'info', title, message = '' }) => {
  const now = new Date().toISOString();
  const info = db.prepare(
    'INSERT INTO crm_notifications (kind, title, message, is_read, created_at) VALUES (?, ?, ?, 0, ?)',
  ).run(String(kind), String(title), String(message), now);
  return db.prepare('SELECT * FROM crm_notifications WHERE id = ?').get(info.lastInsertRowid);
};

const getNotifications = () =>
  db.prepare('SELECT * FROM crm_notifications ORDER BY id DESC LIMIT 50').all().map((n) => ({
    ...n,
    is_read: Boolean(n.is_read),
  }));

const markNotificationRead = (id) => {
  db.prepare('UPDATE crm_notifications SET is_read = 1 WHERE id = ?').run(Number(id));
  return true;
};

const markAllNotificationsRead = () => {
  db.prepare('UPDATE crm_notifications SET is_read = 1').run();
  return true;
};

// ─── Website Contacts & Inquiries (persisted + CRM notification) ──────────────
const createContact = (contact) => {
  const now = contact.createdAt || new Date().toISOString();
  const info = db.prepare(
    'INSERT INTO website_contacts (name, email, phone, subject, message, createdAt) VALUES (?, ?, ?, ?, ?, ?)',
  ).run(
    String(contact.name || ''),
    String(contact.email || ''),
    String(contact.phone || ''),
    String(contact.subject || ''),
    String(contact.message || ''),
    now,
  );
  const row = db.prepare('SELECT * FROM website_contacts WHERE id = ?').get(info.lastInsertRowid);
  createNotification({
    kind: 'contact',
    title: `New Contact: ${row.name}`,
    message: `${row.subject || 'Inquiry'} — ${row.phone || row.email}`,
  });
  logActivity({
    entity_type: 'contact',
    entity_id: row.id,
    kind: 'inbound',
    title: `Contact message from ${row.name}`,
    detail: row.message.slice(0, 120),
  });
  return row;
};

const getContacts = () => db.prepare('SELECT * FROM website_contacts ORDER BY id DESC').all();
const updateContact = (id, data) => {
  const existing = db.prepare('SELECT * FROM website_contacts WHERE id = ?').get(Number(id));
  if (!existing) return null;
  db.prepare('UPDATE website_contacts SET status = ? WHERE id = ?').run(
    data.status !== undefined ? String(data.status) : existing.status,
    Number(id),
  );
  return db.prepare('SELECT * FROM website_contacts WHERE id = ?').get(Number(id));
};
const deleteContact = (id) => db.prepare('DELETE FROM website_contacts WHERE id = ?').run(Number(id)).changes > 0;

const createInquiry = (inq) => {
  const now = inq.createdAt || new Date().toISOString();
  const info = db.prepare(
    'INSERT INTO website_inquiries (productName, qty, customerName, customerPhone, customerEmail, address, note, createdAt) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
  ).run(
    String(inq.productName || ''),
    Number(inq.qty) || 1,
    String(inq.customerName || ''),
    String(inq.customerPhone || ''),
    String(inq.customerEmail || ''),
    String(inq.address || ''),
    String(inq.note || ''),
    now,
  );
  const row = db.prepare('SELECT * FROM website_inquiries WHERE id = ?').get(info.lastInsertRowid);
  createNotification({
    kind: 'inquiry',
    title: `Quote Request: ${row.productName} ×${row.qty}`,
    message: `${row.customerName} (${row.customerPhone})`,
  });
  logActivity({
    entity_type: 'inquiry',
    entity_id: row.id,
    kind: 'quote',
    title: `Quote inquiry for ${row.productName} ×${row.qty}`,
    detail: `${row.customerName} · ${row.customerPhone}`,
  });
  return row;
};

const getInquiries = () => db.prepare('SELECT * FROM website_inquiries ORDER BY id DESC').all();
const updateInquiry = (id, data) => {
  const existing = db.prepare('SELECT * FROM website_inquiries WHERE id = ?').get(Number(id));
  if (!existing) return null;
  db.prepare(
    'UPDATE website_inquiries SET status = ? WHERE id = ?',
  ).run(
    data.status !== undefined ? String(data.status) : existing.status,
    Number(id),
  );
  return db.prepare('SELECT * FROM website_inquiries WHERE id = ?').get(Number(id));
};
const deleteInquiry = (id) => db.prepare('DELETE FROM website_inquiries WHERE id = ?').run(Number(id)).changes > 0;

// ─── CRM Tags & Customer Tagging ──────────────────────────────────────────────
const getTags = () =>
  db.prepare(`
    SELECT t.*, COUNT(ct.customer_id) AS customer_count
    FROM crm_tags t
    LEFT JOIN crm_customer_tags ct ON ct.tag_id = t.id
    GROUP BY t.id
    ORDER BY t.name ASC
  `).all();

const createTag = ({ name, color = '#00b4d8' }) => {
  const info = db.prepare('INSERT INTO crm_tags (name, color) VALUES (?, ?)').run(
    String(name).trim(),
    String(color).trim(),
  );
  return db.prepare('SELECT * FROM crm_tags WHERE id = ?').get(info.lastInsertRowid);
};

const deleteTag = (id) => db.prepare('DELETE FROM crm_tags WHERE id = ?').run(Number(id)).changes > 0;

const setCustomerTags = (customerId, tagIds = []) => {
  db.exec('BEGIN IMMEDIATE');
  try {
    db.prepare('DELETE FROM crm_customer_tags WHERE customer_id = ?').run(Number(customerId));
    const ins = db.prepare('INSERT OR IGNORE INTO crm_customer_tags (customer_id, tag_id) VALUES (?, ?)');
    for (const tagId of tagIds) ins.run(Number(customerId), Number(tagId));
    db.exec('COMMIT');
  } catch (err) {
    try { db.exec('ROLLBACK'); } catch { /* ignore */ }
    throw err;
  }
  return getCustomerTags(customerId);
};

const getCustomerTags = (customerId) =>
  db.prepare(`
    SELECT t.* FROM crm_tags t
    INNER JOIN crm_customer_tags ct ON ct.tag_id = t.id
    WHERE ct.customer_id = ?
    ORDER BY t.name ASC
  `).all(Number(customerId));

const getAllCustomerTagMap = () => {
  const rows = db.prepare(`
    SELECT ct.customer_id, t.id, t.name, t.color
    FROM crm_customer_tags ct
    INNER JOIN crm_tags t ON t.id = ct.tag_id
    ORDER BY t.name ASC
  `).all();
  const map = {};
  for (const r of rows) {
    if (!map[r.customer_id]) map[r.customer_id] = [];
    map[r.customer_id].push({ id: r.id, name: r.name, color: r.color });
  }
  return map;
};

// ─── CRM Deals (Sales Pipeline / Kanban) ──────────────────────────────────────
const hydrateDeal = (row) => (row ? { ...row, value: Number(row.value), quantity: Number(row.quantity) } : null);

const getDeals = ({ stage, search } = {}) => {
  let rows = db.prepare(`
    SELECT d.*, p.nameEn AS product_name, p.unit AS product_unit, p.stock AS product_stock
    FROM crm_deals d
    LEFT JOIN products p ON p.id = d.product_id
    ORDER BY d.id DESC
  `).all().map(hydrateDeal);

  if (stage && ['lead', 'quoted', 'negotiation', 'won', 'lost'].includes(stage)) {
    rows = rows.filter((d) => d.stage === stage);
  }
  if (search) {
    const q = String(search).toLowerCase();
    rows = rows.filter(
      (d) =>
        d.title.toLowerCase().includes(q) ||
        (d.customer_name || '').toLowerCase().includes(q) ||
        (d.product_name || '').toLowerCase().includes(q),
    );
  }
  return rows;
};

const getDealById = (id) =>
  hydrateDeal(
    db.prepare(`
      SELECT d.*, p.nameEn AS product_name, p.unit AS product_unit, p.stock AS product_stock
      FROM crm_deals d
      LEFT JOIN products p ON p.id = d.product_id
      WHERE d.id = ?
    `).get(Number(id)),
  );

const createDeal = (data) => {
  const now = new Date().toISOString();
  const info = db.prepare(`
    INSERT INTO crm_deals (
      title, customer_id, customer_name, customer_phone,
      product_id, quantity, value, stage, source, expected_close, notes, created_at, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    String(data.title || '').trim(),
    data.customer_id ? Number(data.customer_id) : null,
    String(data.customer_name || '').trim(),
    String(data.customer_phone || '').trim(),
    data.product_id ? Number(data.product_id) : null,
    Math.max(1, Math.floor(Number(data.quantity) || 1)),
    Math.max(0, Number(data.value) || 0),
    ['lead', 'quoted', 'negotiation', 'won', 'lost'].includes(data.stage) ? data.stage : 'lead',
    String(data.source || 'website'),
    String(data.expected_close || ''),
    String(data.notes || ''),
    now,
    now,
  );
  const deal = getDealById(info.lastInsertRowid);
  logActivity({
    entity_type: 'deal',
    entity_id: deal.id,
    kind: 'pipeline',
    title: `New deal: ${deal.title}`,
    detail: `Stage: ${deal.stage} · Rs. ${deal.value}`,
  });
  return deal;
};

const updateDeal = (id, data) => {
  const existing = getDealById(id);
  if (!existing) return null;
  const now = new Date().toISOString();
  const allowed = ['lead', 'quoted', 'negotiation', 'won', 'lost'];
  const nextStage = data.stage && allowed.includes(data.stage) ? data.stage : existing.stage;
  db.prepare(`
    UPDATE crm_deals SET
      title = ?, customer_id = ?, customer_name = ?, customer_phone = ?,
      product_id = ?, quantity = ?, value = ?, stage = ?, source = ?,
      order_id = ?, expected_close = ?, notes = ?, updated_at = ?
    WHERE id = ?
  `).run(
    data.title !== undefined ? String(data.title).trim() : existing.title,
    data.customer_id !== undefined ? (data.customer_id ? Number(data.customer_id) : null) : existing.customer_id,
    data.customer_name !== undefined ? String(data.customer_name).trim() : existing.customer_name,
    data.customer_phone !== undefined ? String(data.customer_phone).trim() : existing.customer_phone,
    data.product_id !== undefined ? (data.product_id ? Number(data.product_id) : null) : existing.product_id,
    data.quantity !== undefined ? Math.max(1, Math.floor(Number(data.quantity) || 1)) : existing.quantity,
    data.value !== undefined ? Math.max(0, Number(data.value) || 0) : existing.value,
    nextStage,
    data.source !== undefined ? String(data.source) : existing.source,
    data.order_id !== undefined ? (data.order_id ? Number(data.order_id) : null) : existing.order_id,
    data.expected_close !== undefined ? String(data.expected_close) : existing.expected_close,
    data.notes !== undefined ? String(data.notes) : existing.notes,
    now,
    Number(id),
  );
  const updated = getDealById(id);
  if (nextStage !== existing.stage) {
    logActivity({
      entity_type: 'deal',
      entity_id: id,
      kind: nextStage === 'won' ? 'won' : 'stage',
      title: `Deal moved to ${nextStage.toUpperCase()}: ${updated.title}`,
      detail: `Rs. ${updated.value}`,
    });
    if (nextStage === 'won') {
      createNotification({
        kind: 'deal_won',
        title: `Deal Won: ${updated.title}`,
        message: `Value: Rs. ${updated.value}`,
      });
    }
  }
  return updated;
};

const deleteDeal = (id) => db.prepare('DELETE FROM crm_deals WHERE id = ?').run(Number(id)).changes > 0;

// ─── Quick Replies & Webhooks ─────────────────────────────────────────────────
const getQuickReplies = () => db.prepare('SELECT * FROM crm_quick_replies ORDER BY id ASC').all();
const createQuickReply = ({ title, category = 'general', body }) => {
  const info = db.prepare('INSERT INTO crm_quick_replies (title, category, body) VALUES (?, ?, ?)').run(
    String(title).trim(), String(category).trim(), String(body).trim(),
  );
  return db.prepare('SELECT * FROM crm_quick_replies WHERE id = ?').get(info.lastInsertRowid);
};
const deleteQuickReply = (id) => db.prepare('DELETE FROM crm_quick_replies WHERE id = ?').run(Number(id)).changes > 0;

const getWebhooks = () =>
  db.prepare('SELECT * FROM crm_webhooks ORDER BY id DESC').all().map((w) => ({
    ...w,
    active: Boolean(w.active),
  }));
const createWebhook = ({ url, events = 'order.created,deal.won,stock.low' }) => {
  const now = new Date().toISOString();
  const info = db.prepare('INSERT INTO crm_webhooks (url, events, active, created_at) VALUES (?, ?, 1, ?)').run(
    String(url).trim(), String(events).trim(), now,
  );
  return db.prepare('SELECT * FROM crm_webhooks WHERE id = ?').get(info.lastInsertRowid);
};
const deleteWebhook = (id) => db.prepare('DELETE FROM crm_webhooks WHERE id = ?').run(Number(id)).changes > 0;

// ─── Full CRM Flow: Inbox, Broadcasts, Automations (ported from wacrm) ────────
db.exec(`
  CREATE TABLE IF NOT EXISTS crm_conversations (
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

  CREATE TABLE IF NOT EXISTS crm_messages (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    conversation_id INTEGER NOT NULL,
    direction TEXT NOT NULL CHECK(direction IN ('inbound', 'outbound')),
    body TEXT NOT NULL,
    created_at TEXT NOT NULL,
    FOREIGN KEY (conversation_id) REFERENCES crm_conversations(id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS crm_broadcasts (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    tag_name TEXT NOT NULL DEFAULT 'All Customers',
    message TEXT NOT NULL,
    recipient_count INTEGER NOT NULL DEFAULT 0,
    status TEXT NOT NULL DEFAULT 'sent',
    created_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS crm_automations (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    trigger_event TEXT NOT NULL,
    action_type TEXT NOT NULL,
    config_json TEXT NOT NULL DEFAULT '{}',
    active INTEGER NOT NULL DEFAULT 1,
    runs_count INTEGER NOT NULL DEFAULT 0,
    created_at TEXT NOT NULL
  );
`);

function seedFullCrmFlow() {
  const now = new Date().toISOString();
  if (db.prepare('SELECT COUNT(*) AS cnt FROM crm_conversations').get().cnt === 0) {
    const insC = db.prepare('INSERT INTO crm_conversations (contact_name, contact_phone, channel, status, assigned_to, unread_count, last_message, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)');
    const insM = db.prepare('INSERT INTO crm_messages (conversation_id, direction, body, created_at) VALUES (?, ?, ?, ?)');
    const c1 = insC.run('Ramesh Shrestha', '9851122334', 'whatsapp', 'open', 'Dipak Sharma', 1, 'Please confirm rate for 100kg Grade A Salyani Timur.', now).lastInsertRowid;
    insM.run(c1, 'inbound', 'Namaste Dhakal Traders! Do you have fresh Timur export grade in stock?', now);
    insM.run(c1, 'outbound', 'Namaste Ramesh ji! Yes, 1,998 kg graded Salyani Timur is available at Rs. 1,200/kg.', now);
    insM.run(c1, 'inbound', 'Please confirm rate for 100kg Grade A Salyani Timur.', now);

    const c2 = insC.run('Sita Gurung', '9847001122', 'website', 'pending', 'Admin', 0, 'Thank you! We will confirm our ginger crate order tomorrow.', now).lastInsertRowid;
    insM.run(c2, 'inbound', 'Looking for 200 kg fresh organic ginger weekly to Butwal.', now);
    insM.run(c2, 'outbound', 'Rate is Rs. 120/kg (crate discount available for 200 kg+).', now);
    insM.run(c2, 'inbound', 'Thank you! We will confirm our ginger crate order tomorrow.', now);
  }

  if (db.prepare('SELECT COUNT(*) AS cnt FROM crm_automations').get().cnt === 0) {
    const insA = db.prepare('INSERT INTO crm_automations (name, trigger_event, action_type, config_json, active, runs_count, created_at) VALUES (?, ?, ?, ?, 1, ?, ?)');
    insA.run('Low Stock Alert', 'product.stock <= 50', 'create_notification', '{"severity":"warning"}', 3, now);
    insA.run('Website Inquiry → CRM Lead', 'inquiry.created', 'create_deal', '{"stage":"lead"}', 5, now);
    insA.run('Sale Order → Activity Log', 'order.sale.completed', 'log_activity', '{"notify":true}', 1, now);
    insA.run('Won Deal → WhatsApp Follow-Up', 'deal.stage == won', 'prepare_template', '{"template":"Order Confirmation"}', 0, now);
  }

  if (db.prepare('SELECT COUNT(*) AS cnt FROM crm_broadcasts').get().cnt === 0) {
    db.prepare('INSERT INTO crm_broadcasts (title, tag_name, message, recipient_count, status, created_at) VALUES (?, ?, ?, ?, ?, ?)').run(
      'New Timur Harvest 2083 Stock Open',
      'Timur Buyer',
      'Namaste! Freshly graded Salyani Timur (Zanthoxylum armatum) is now ready in 500g, 1kg, and 25kg sacks. Call +977-9857823400.',
      12,
      'sent',
      now,
    );
  }
}

seedFullCrmFlow();

// Bootstrap a default admin user so local dev works out of the box.
// In production, never seed a hardcoded password — require ADMIN_DEFAULT_PASSWORD.
const bootstrapAdmin = () => {
  const existingAdmin = db.prepare('SELECT id FROM users WHERE role = ? LIMIT 1').get('admin');
  if (existingAdmin) return;
  const isProd = process.env.NODE_ENV === 'production';
  const seedPassword = process.env.ADMIN_DEFAULT_PASSWORD || (isProd ? '' : 'Admin@1234');
  if (!seedPassword) {
    console.warn('[auth] No admin user exists and ADMIN_DEFAULT_PASSWORD is not set in production. Skipping default admin seed.');
    return;
  }
  const salt = bcrypt.genSaltSync(10);
  const passwordHash = bcrypt.hashSync(seedPassword, salt);
  const id = `admin_${Date.now()}`;
  db.prepare(
    'INSERT INTO users (id, name, email, password, role, createdAt) VALUES (?, ?, ?, ?, ?, ?)',
  ).run(
    id,
    'System Administrator',
    process.env.ADMIN_DEFAULT_EMAIL || 'admin@dhakaltraders.com.np',
    passwordHash,
    'admin',
    new Date().toISOString(),
  );
};
bootstrapAdmin();

const getConversations = () => db.prepare('SELECT * FROM crm_conversations ORDER BY updated_at DESC, id DESC').all();
const getConversationMessages = (id) => db.prepare('SELECT * FROM crm_messages WHERE conversation_id = ? ORDER BY id ASC').all(Number(id));
const createConversation = ({ contact_name, contact_phone = '', channel = 'whatsapp', body = '' }) => {
  const now = new Date().toISOString();
  const id = Number(
    db.prepare('INSERT INTO crm_conversations (contact_name, contact_phone, channel, status, unread_count, last_message, updated_at) VALUES (?, ?, ?, ?, 0, ?, ?)').run(
      String(contact_name || 'Guest').trim(), String(contact_phone || '').trim(), String(channel), 'open', String(body).slice(0, 140), now,
    ).lastInsertRowid,
  );
  if (body) db.prepare('INSERT INTO crm_messages (conversation_id, direction, body, created_at) VALUES (?, ?, ?, ?)').run(id, 'inbound', String(body), now);
  return db.prepare('SELECT * FROM crm_conversations WHERE id = ?').get(id);
};
const addConversationMessage = (conversationId, { direction = 'outbound', body }) => {
  const now = new Date().toISOString();
  db.prepare('INSERT INTO crm_messages (conversation_id, direction, body, created_at) VALUES (?, ?, ?, ?)').run(Number(conversationId), direction === 'inbound' ? 'inbound' : 'outbound', String(body), now);
  db.prepare('UPDATE crm_conversations SET last_message = ?, unread_count = 0, updated_at = ? WHERE id = ?').run(String(body).slice(0, 140), now, Number(conversationId));
  return getConversationMessages(conversationId);
};
const updateConversationStatus = (id, status) => {
  if (!['open', 'pending', 'resolved'].includes(status)) return null;
  db.prepare('UPDATE crm_conversations SET status = ?, unread_count = 0 WHERE id = ?').run(status, Number(id));
  return db.prepare('SELECT * FROM crm_conversations WHERE id = ?').get(Number(id));
};

const getBroadcasts = () => db.prepare('SELECT * FROM crm_broadcasts ORDER BY id DESC').all();
const createBroadcast = ({ title, tag_name = 'All Customers', message }) => {
  const now = new Date().toISOString();
  let recipientCount = db.prepare('SELECT COUNT(*) AS cnt FROM customers').get().cnt;
  if (tag_name !== 'All Customers') {
    const tagged = db.prepare(`SELECT COUNT(DISTINCT ct.customer_id) AS cnt FROM crm_customer_tags ct INNER JOIN crm_tags t ON t.id = ct.tag_id WHERE t.name = ?`).get(tag_name);
    recipientCount = tagged ? tagged.cnt : 0;
  }
  const id = Number(
    db.prepare('INSERT INTO crm_broadcasts (title, tag_name, message, recipient_count, status, created_at) VALUES (?, ?, ?, ?, ?, ?)').run(
      String(title).trim(), String(tag_name), String(message).trim(), recipientCount, 'sent', now,
    ).lastInsertRowid,
  );
  logActivity({ entity_type: 'broadcast', entity_id: id, kind: 'broadcast', title: `Broadcast sent: ${title}`, detail: `Target: ${tag_name} (${recipientCount} contacts)` });
  return db.prepare('SELECT * FROM crm_broadcasts WHERE id = ?').get(id);
};

const getAutomations = () => db.prepare('SELECT * FROM crm_automations ORDER BY id ASC').all().map((a) => ({ ...a, active: Boolean(a.active) }));
const createAutomation = ({ name, trigger_event, action_type, config_json = '{}' }) => {
  const now = new Date().toISOString();
  const id = Number(db.prepare('INSERT INTO crm_automations (name, trigger_event, action_type, config_json, active, runs_count, created_at) VALUES (?, ?, ?, ?, 1, 0, ?)').run(String(name).trim(), String(trigger_event).trim(), String(action_type).trim(), String(config_json), now).lastInsertRowid);
  return db.prepare('SELECT * FROM crm_automations WHERE id = ?').get(id);
};
const toggleAutomation = (id, active) => {
  db.prepare('UPDATE crm_automations SET active = ? WHERE id = ?').run(active ? 1 : 0, Number(id));
  const row = db.prepare('SELECT * FROM crm_automations WHERE id = ?').get(Number(id));
  return row ? { ...row, active: Boolean(row.active) } : null;
};
const deleteAutomation = (id) => db.prepare('DELETE FROM crm_automations WHERE id = ?').run(Number(id)).changes > 0;

// ─── CRM Overview KPIs ────────────────────────────────────────────────────────
const getCrmOverview = () => {
  const deals = getDeals();
  const stages = { lead: 0, quoted: 0, negotiation: 0, won: 0, lost: 0 };
  let openValue = 0;
  let wonValue = 0;
  for (const d of deals) {
    stages[d.stage] = (stages[d.stage] || 0) + 1;
    if (d.stage === 'won') wonValue += d.value;
    else if (d.stage !== 'lost') openValue += d.value;
  }
  const unreadCount = db.prepare('SELECT COUNT(*) AS cnt FROM crm_notifications WHERE is_read = 0').get().cnt;
  return {
    totalDeals: deals.length,
    openPipelineValue: Math.round(openValue * 100) / 100,
    wonValue: Math.round(wonValue * 100) / 100,
    stages,
    unreadNotifications: Number(unreadCount),
    openConversations: db.prepare("SELECT COUNT(*) AS cnt FROM crm_conversations WHERE status != 'resolved'").get().cnt,
    broadcastsSent: db.prepare('SELECT COUNT(*) AS cnt FROM crm_broadcasts').get().cnt,
    activeAutomations: db.prepare('SELECT COUNT(*) AS cnt FROM crm_automations WHERE active = 1').get().cnt,
    tagsCount: db.prepare('SELECT COUNT(*) AS cnt FROM crm_tags').get().cnt,
    quickRepliesCount: db.prepare('SELECT COUNT(*) AS cnt FROM crm_quick_replies').get().cnt,
    webhooksCount: db.prepare('SELECT COUNT(*) AS cnt FROM crm_webhooks').get().cnt,
    recentActivities: getActivities(12),
  };
};

module.exports = {
  // Persisted core
  findUserByEmail, findUserById, createUser, updateUser,
  getTasksByUser, createTask, updateTask, deleteTask,
  createContact, getContacts, updateContact, deleteContact,
  createInquiry, getInquiries, updateInquiry, deleteInquiry,
  // CRM
  logActivity, getActivities,
  createNotification, getNotifications, markNotificationRead, markAllNotificationsRead,
  getTags, createTag, deleteTag, setCustomerTags, getCustomerTags, getAllCustomerTagMap,
  getDeals, getDealById, createDeal, updateDeal, deleteDeal,
  getQuickReplies, createQuickReply, deleteQuickReply,
  getWebhooks, createWebhook, deleteWebhook,
  getConversations, getConversationMessages, createConversation, addConversationMessage, updateConversationStatus,
  getBroadcasts, createBroadcast,
  getAutomations, createAutomation, toggleAutomation, deleteAutomation,
  getCrmOverview,
};
