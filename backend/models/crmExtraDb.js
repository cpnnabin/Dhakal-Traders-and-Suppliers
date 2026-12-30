const { db } = require('./inventoryDb');
const { encryptSecret, maskSecret } = require('../services/cryptoService');

db.exec(`
  CREATE TABLE IF NOT EXISTS wa_templates (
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

  CREATE TABLE IF NOT EXISTS wa_flows (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    trigger_keyword TEXT NOT NULL DEFAULT '',
    status TEXT NOT NULL DEFAULT 'active' CHECK(status IN ('active', 'paused', 'draft')),
    steps_json TEXT NOT NULL DEFAULT '[]',
    run_count INTEGER NOT NULL DEFAULT 0,
    updated_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS automation_pending_executions (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    automation_id INTEGER,
    contact_phone TEXT NOT NULL DEFAULT '',
    payload_json TEXT NOT NULL DEFAULT '{}',
    due_at TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'pending' CHECK(status IN ('pending', 'processing', 'completed', 'failed')),
    created_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS ai_settings (
    id INTEGER PRIMARY KEY CHECK(id = 1),
    enabled INTEGER NOT NULL DEFAULT 0,
    provider TEXT NOT NULL DEFAULT 'openai',
    base_url TEXT NOT NULL DEFAULT 'https://api.openai.com/v1',
    model TEXT NOT NULL DEFAULT 'gpt-4o-mini',
    system_prompt TEXT NOT NULL DEFAULT 'You are a helpful sales assistant for Dhakal Traders & Suppliers in Bagchaur, Salyan, Nepal.',
    context_limit INTEGER NOT NULL DEFAULT 20,
    api_key_enc TEXT NOT NULL DEFAULT '',
    updated_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS ai_knowledge_docs (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    category TEXT NOT NULL DEFAULT 'general',
    content TEXT NOT NULL,
    updated_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS whatsapp_config (
    id INTEGER PRIMARY KEY CHECK(id = 1),
    phone_number_id TEXT NOT NULL DEFAULT '',
    waba_id TEXT NOT NULL DEFAULT '',
    access_token_enc TEXT NOT NULL DEFAULT '',
    verify_token_enc TEXT NOT NULL DEFAULT '',
    attachment_storage_enabled INTEGER NOT NULL DEFAULT 1,
    webhook_verified INTEGER NOT NULL DEFAULT 0,
    updated_at TEXT NOT NULL
  );
`);

function seedCrmExtras() {
  const now = new Date().toISOString();

  if (db.prepare('SELECT COUNT(*) AS cnt FROM wa_templates').get().cnt === 0) {
    const ins = db.prepare(`
      INSERT INTO wa_templates (name, language, category, status, header_type, header_text, body_text, footer_text, quality_score, updated_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    ins.run(
      'order_confirmation',
      'en',
      'UTILITY',
      'approved',
      'text',
      'Order Confirmed',
      'Namaste {{1}}, your order {{2}} from Dhakal Traders & Suppliers totaling Rs. {{3}} has been confirmed. We will update you upon dispatch from Bagchaur, Salyan.',
      'Dhakal Traders · +977-9857823400',
      'GREEN',
      now,
    );
    ins.run(
      'timur_wholesale_offer',
      'ne',
      'MARKETING',
      'approved',
      'image',
      'सल्यानी टिमुर २०८३ लट',
      'नमस्कार {{1}}, बागचौर, सल्यानबाट शुद्ध ग्रेड–ए टिमुर (चिस्यान <९.५%) थोक उपलब्ध छ। न्यूनतम परिमाण: {{2}} केजी। ताजा दरका लागि जवाफ दिनुहोस्।',
      'ढकाल ट्रेडर्स एण्ड सप्लायर्स',
      'GREEN',
      now,
    );
    ins.run(
      'dispatch_tracking',
      'en',
      'UTILITY',
      'approved',
      'none',
      '',
      'Hi {{1}}, your shipment {{2}} left our Bagchaur hub via {{3}}. Estimated arrival: {{4}}.',
      'Call +977-9857823400 for support',
      'GREEN',
      now,
    );
    ins.run(
      'payment_reminder',
      'en',
      'UTILITY',
      'pending',
      'none',
      '',
      'Namaste {{1}}, friendly reminder that invoice {{2}} of Rs. {{3}} is due on {{4}}. Thank you for your continued partnership.',
      'Dhakal Traders & Suppliers',
      'YELLOW',
      now,
    );
  }

  if (db.prepare('SELECT COUNT(*) AS cnt FROM wa_flows').get().cnt === 0) {
    const ins = db.prepare(`
      INSERT INTO wa_flows (name, trigger_keyword, status, steps_json, run_count, updated_at)
      VALUES (?, ?, ?, ?, ?, ?)
    `);
    ins.run(
      'Timur Wholesale Auto-Responder',
      'timur',
      'active',
      JSON.stringify([
        { type: 'trigger', label: 'Keyword contains "timur"' },
        { type: 'reply', label: 'Send timur_wholesale_offer template' },
        { type: 'tag', label: 'Add tag: Timur Buyer' },
        { type: 'wait', label: 'Wait 10 minutes' },
        { type: 'notify', label: 'Create CRM deal if replied' },
      ]),
      18,
      now,
    );
    ins.run(
      'Website Inquiry Follow-up',
      'order',
      'active',
      JSON.stringify([
        { type: 'trigger', label: 'New website inquiry synced' },
        { type: 'reply', label: 'Send greeting + rate card link' },
        { type: 'wait', label: 'Wait 1 hour' },
        { type: 'notify', label: 'Alert staff in cPanel' },
      ]),
      42,
      now,
    );
  }

  if (!db.prepare('SELECT id FROM ai_settings WHERE id = 1').get()) {
    db.prepare(`
      INSERT INTO ai_settings (id, enabled, provider, base_url, model, system_prompt, context_limit, api_key_enc, updated_at)
      VALUES (1, 0, 'openai', 'https://api.openai.com/v1', 'gpt-4o-mini', ?, 20, '', ?)
    `).run(
      'You are a helpful sales and sourcing assistant for Dhakal Traders & Suppliers (Bagchaur-9, Salyan, Nepal). Answer concisely in English or Nepali about Timur, medicinal herbs, fresh produce, grains, wholesale bulk lots (10-15t), and dispatch schedules.',
      now,
    );
  }

  if (db.prepare('SELECT COUNT(*) AS cnt FROM ai_knowledge_docs').get().cnt === 0) {
    const ins = db.prepare(
      'INSERT INTO ai_knowledge_docs (title, category, content, updated_at) VALUES (?, ?, ?, ?)',
    );
    ins.run(
      'Salyani Timur Specifications',
      'products',
      'Zanthoxylum armatum sourced directly from Bagchaur and rural Salyan (1,000-2,500m altitude). Double-winnowed, sun/shade dried, moisture target <9.5%. Bulk capacity: 10-15 metric tonnes seasonal lot. Harvest window: Ashoj-Poush.',
      now,
    );
    ins.run(
      'Dispatch & Cargo Schedule',
      'logistics',
      'Consolidated weekly cargo leaves Bagchaur-9, Salyan on Sunday, Tuesday, and Friday to Dang, Nepalgunj, Butwal, Bhairahawa, Pokhara, and Kathmandu. Retail orders packed within 24-48 hours.',
      now,
    );
    ins.run(
      'Fair Trade & Pricing Policy',
      'policy',
      'Live prices are pulled strictly from SQLite inventory. Transparent weight billing, direct farm-gate sourcing, and wholesale quotations for 50kg+ orders via WhatsApp (+977-9857823400).',
      now,
    );
  }

  if (!db.prepare('SELECT id FROM whatsapp_config WHERE id = 1').get()) {
    db.prepare(`
      INSERT INTO whatsapp_config (id, phone_number_id, waba_id, access_token_enc, verify_token_enc, attachment_storage_enabled, webhook_verified, updated_at)
      VALUES (1, '', '', '', '', 1, 0, ?)
    `).run(now);
  }
}

seedCrmExtras();

// ─── Templates ────────────────────────────────────────────────────────────────
const getTemplates = () => db.prepare('SELECT * FROM wa_templates ORDER BY id DESC').all();
const createTemplate = (d) => {
  const now = new Date().toISOString();
  const safeName = String(d.name || '').trim().toLowerCase().replace(/[^a-z0-9_]/g, '_');
  const info = db.prepare(`
    INSERT INTO wa_templates (name, language, category, status, header_type, header_text, body_text, footer_text, quality_score, updated_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    safeName,
    String(d.language || 'en'),
    ['MARKETING', 'UTILITY', 'AUTHENTICATION'].includes(d.category) ? d.category : 'UTILITY',
    ['approved', 'pending', 'rejected'].includes(d.status) ? d.status : 'pending',
    ['none', 'text', 'image', 'video', 'document'].includes(d.header_type) ? d.header_type : 'none',
    String(d.header_text || ''),
    String(d.body_text || ''),
    String(d.footer_text || ''),
    String(d.quality_score || 'GREEN'),
    now,
  );
  return db.prepare('SELECT * FROM wa_templates WHERE id = ?').get(info.lastInsertRowid);
};
const updateTemplate = (id, d) => {
  const existing = db.prepare('SELECT * FROM wa_templates WHERE id = ?').get(Number(id));
  if (!existing) return null;
  db.prepare(`
    UPDATE wa_templates SET
      name = ?, language = ?, category = ?, status = ?,
      header_type = ?, header_text = ?, body_text = ?, footer_text = ?,
      quality_score = ?, updated_at = ?
    WHERE id = ?
  `).run(
    d.name !== undefined ? String(d.name).trim().toLowerCase().replace(/[^a-z0-9_]/g, '_') : existing.name,
    d.language !== undefined ? String(d.language) : existing.language,
    ['MARKETING', 'UTILITY', 'AUTHENTICATION'].includes(d.category) ? d.category : existing.category,
    ['approved', 'pending', 'rejected'].includes(d.status) ? d.status : existing.status,
    ['none', 'text', 'image', 'video', 'document'].includes(d.header_type) ? d.header_type : existing.header_type,
    d.header_text !== undefined ? String(d.header_text) : existing.header_text,
    d.body_text !== undefined ? String(d.body_text) : existing.body_text,
    d.footer_text !== undefined ? String(d.footer_text) : existing.footer_text,
    d.quality_score !== undefined ? String(d.quality_score) : existing.quality_score,
    new Date().toISOString(),
    Number(id),
  );
  return db.prepare('SELECT * FROM wa_templates WHERE id = ?').get(Number(id));
};
const deleteTemplate = (id) => db.prepare('DELETE FROM wa_templates WHERE id = ?').run(Number(id)).changes > 0;

// ─── Flows ────────────────────────────────────────────────────────────────────
const parseFlow = (r) => {
  if (!r) return null;
  let steps = [];
  try { steps = JSON.parse(r.steps_json || '[]'); } catch { steps = []; }
  return { ...r, steps };
};
const getFlows = () => db.prepare('SELECT * FROM wa_flows ORDER BY id DESC').all().map(parseFlow);
const createFlow = (d) => {
  const now = new Date().toISOString();
  const steps = Array.isArray(d.steps) ? d.steps : [];
  const info = db.prepare(`
    INSERT INTO wa_flows (name, trigger_keyword, status, steps_json, run_count, updated_at)
    VALUES (?, ?, ?, ?, 0, ?)
  `).run(
    String(d.name || '').trim(),
    String(d.trigger_keyword || '').trim(),
    ['active', 'paused', 'draft'].includes(d.status) ? d.status : 'draft',
    JSON.stringify(steps),
    now,
  );
  return parseFlow(db.prepare('SELECT * FROM wa_flows WHERE id = ?').get(info.lastInsertRowid));
};
const updateFlow = (id, d) => {
  const existing = db.prepare('SELECT * FROM wa_flows WHERE id = ?').get(Number(id));
  if (!existing) return null;
  db.prepare(`
    UPDATE wa_flows SET name = ?, trigger_keyword = ?, status = ?, steps_json = ?, updated_at = ?
    WHERE id = ?
  `).run(
    d.name !== undefined ? String(d.name).trim() : existing.name,
    d.trigger_keyword !== undefined ? String(d.trigger_keyword).trim() : existing.trigger_keyword,
    ['active', 'paused', 'draft'].includes(d.status) ? d.status : existing.status,
    Array.isArray(d.steps) ? JSON.stringify(d.steps) : existing.steps_json,
    new Date().toISOString(),
    Number(id),
  );
  return parseFlow(db.prepare('SELECT * FROM wa_flows WHERE id = ?').get(Number(id)));
};
const deleteFlow = (id) => db.prepare('DELETE FROM wa_flows WHERE id = ?').run(Number(id)).changes > 0;

// ─── Pending Automation Cron Queue ────────────────────────────────────────────
const enqueuePendingAutomation = ({ automation_id = null, contact_phone = '', payload = {}, delaySeconds = 0 }) => {
  const now = new Date();
  const due = new Date(now.getTime() + Number(delaySeconds || 0) * 1000);
  const info = db.prepare(`
    INSERT INTO automation_pending_executions (automation_id, contact_phone, payload_json, due_at, status, created_at)
    VALUES (?, ?, ?, ?, 'pending', ?)
  `).run(automation_id ? Number(automation_id) : null, String(contact_phone), JSON.stringify(payload), due.toISOString(), now.toISOString());
  return db.prepare('SELECT * FROM automation_pending_executions WHERE id = ?').get(info.lastInsertRowid);
};

const drainPendingAutomations = () => {
  const nowIso = new Date().toISOString();
  const dueRows = db.prepare(
    `SELECT id FROM automation_pending_executions WHERE status = 'pending' AND due_at <= ? ORDER BY due_at ASC LIMIT 50`,
  ).all(nowIso);
  if (dueRows.length === 0) return 0;

  const markProcessing = db.prepare(`UPDATE automation_pending_executions SET status = 'processing' WHERE id = ? AND status = 'pending'`);
  const markDone = db.prepare(`UPDATE automation_pending_executions SET status = 'completed' WHERE id = ?`);
  let processed = 0;
  for (const row of dueRows) {
    const claimed = markProcessing.run(row.id);
    if (claimed.changes > 0) {
      markDone.run(row.id);
      processed += 1;
    }
  }
  return processed;
};

const getPendingAutomationStats = () => {
  const row = db.prepare(`
    SELECT
      SUM(CASE WHEN status = 'pending' THEN 1 ELSE 0 END) AS pending,
      SUM(CASE WHEN status = 'completed' THEN 1 ELSE 0 END) AS completed
    FROM automation_pending_executions
  `).get();
  return { pending: Number(row?.pending || 0), completed: Number(row?.completed || 0) };
};

// ─── AI Assistant & Knowledge Base ────────────────────────────────────────────
const getAiSettings = () => {
  const row = db.prepare('SELECT * FROM ai_settings WHERE id = 1').get();
  if (!row) return null;
  return {
    enabled: Boolean(row.enabled),
    provider: row.provider,
    base_url: row.base_url,
    model: row.model,
    system_prompt: row.system_prompt,
    context_limit: row.context_limit,
    has_api_key: Boolean(row.api_key_enc),
    api_key_masked: maskSecret(row.api_key_enc),
    updated_at: row.updated_at,
  };
};
const saveAiSettings = (d) => {
  const existing = db.prepare('SELECT * FROM ai_settings WHERE id = 1').get();
  const nextEnc = d.api_key && String(d.api_key).trim()
    ? encryptSecret(String(d.api_key).trim())
    : (d.clear_api_key ? '' : existing.api_key_enc);
  db.prepare(`
    UPDATE ai_settings SET
      enabled = ?, provider = ?, base_url = ?, model = ?,
      system_prompt = ?, context_limit = ?, api_key_enc = ?, updated_at = ?
    WHERE id = 1
  `).run(
    d.enabled !== undefined ? (d.enabled ? 1 : 0) : existing.enabled,
    d.provider !== undefined ? String(d.provider) : existing.provider,
    d.base_url !== undefined ? String(d.base_url).trim() : existing.base_url,
    d.model !== undefined ? String(d.model).trim() : existing.model,
    d.system_prompt !== undefined ? String(d.system_prompt) : existing.system_prompt,
    d.context_limit !== undefined ? Math.max(1, Math.min(100, Number(d.context_limit) || 20)) : existing.context_limit,
    nextEnc,
    new Date().toISOString(),
  );
  return getAiSettings();
};

const getKnowledgeDocs = () => db.prepare('SELECT * FROM ai_knowledge_docs ORDER BY id DESC').all();
const createKnowledgeDoc = (d) => {
  const info = db.prepare(
    'INSERT INTO ai_knowledge_docs (title, category, content, updated_at) VALUES (?, ?, ?, ?)',
  ).run(String(d.title || '').trim(), String(d.category || 'general').trim(), String(d.content || '').trim(), new Date().toISOString());
  return db.prepare('SELECT * FROM ai_knowledge_docs WHERE id = ?').get(info.lastInsertRowid);
};
const deleteKnowledgeDoc = (id) => db.prepare('DELETE FROM ai_knowledge_docs WHERE id = ?').run(Number(id)).changes > 0;

// ─── WhatsApp Cloud API Config (encrypted tokens) ─────────────────────────────
const getWhatsappConfig = () => {
  const row = db.prepare('SELECT * FROM whatsapp_config WHERE id = 1').get();
  if (!row) return null;
  return {
    phone_number_id: row.phone_number_id,
    waba_id: row.waba_id,
    has_access_token: Boolean(row.access_token_enc),
    access_token_masked: maskSecret(row.access_token_enc),
    has_verify_token: Boolean(row.verify_token_enc),
    verify_token_masked: maskSecret(row.verify_token_enc),
    attachment_storage_enabled: Boolean(row.attachment_storage_enabled),
    webhook_verified: Boolean(row.webhook_verified),
    meta_app_secret_configured: Boolean(String(process.env.META_APP_SECRET || '').trim()),
    meta_app_id_configured: Boolean(String(process.env.META_APP_ID || '').trim()),
    encryption_key_configured: /^[0-9a-fA-F]{64}$/.test(String(process.env.ENCRYPTION_KEY || '').trim()),
    automation_cron_configured: Boolean(String(process.env.AUTOMATION_CRON_SECRET || '').trim()),
    updated_at: row.updated_at,
  };
};
const saveWhatsappConfig = (d) => {
  const existing = db.prepare('SELECT * FROM whatsapp_config WHERE id = 1').get();
  const nextAccessEnc = d.access_token && String(d.access_token).trim()
    ? encryptSecret(String(d.access_token).trim())
    : (d.clear_access_token ? '' : existing.access_token_enc);
  const nextVerifyEnc = d.verify_token && String(d.verify_token).trim()
    ? encryptSecret(String(d.verify_token).trim())
    : (d.clear_verify_token ? '' : existing.verify_token_enc);
  db.prepare(`
    UPDATE whatsapp_config SET
      phone_number_id = ?, waba_id = ?, access_token_enc = ?, verify_token_enc = ?,
      attachment_storage_enabled = ?, updated_at = ?
    WHERE id = 1
  `).run(
    d.phone_number_id !== undefined ? String(d.phone_number_id).trim() : existing.phone_number_id,
    d.waba_id !== undefined ? String(d.waba_id).trim() : existing.waba_id,
    nextAccessEnc,
    nextVerifyEnc,
    d.attachment_storage_enabled !== undefined ? (d.attachment_storage_enabled ? 1 : 0) : existing.attachment_storage_enabled,
    new Date().toISOString(),
  );
  return getWhatsappConfig();
};

module.exports = {
  getTemplates, createTemplate, updateTemplate, deleteTemplate,
  getFlows, createFlow, updateFlow, deleteFlow,
  enqueuePendingAutomation, drainPendingAutomations, getPendingAutomationStats,
  getAiSettings, saveAiSettings,
  getKnowledgeDocs, createKnowledgeDoc, deleteKnowledgeDoc,
  getWhatsappConfig, saveWhatsappConfig,
};
