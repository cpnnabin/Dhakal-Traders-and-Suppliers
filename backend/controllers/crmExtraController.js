const asyncHandler = require('../utils/asyncHandler');
const AppError = require('../utils/AppError');
const {
  getTemplates, createTemplate, updateTemplate, deleteTemplate,
  getFlows, createFlow, updateFlow, deleteFlow,
  drainPendingAutomations, getPendingAutomationStats,
  getAiSettings, saveAiSettings,
  getKnowledgeDocs, createKnowledgeDoc, deleteKnowledgeDoc,
  getWhatsappConfig, saveWhatsappConfig,
} = require('../models/crmExtraDb');
const { getWacrmStatus } = require('../services/wacrmService');

// ── Templates ─────────────────────────────────────────────────────────────────
const listTemplates = asyncHandler(async (_req, res) => {
  res.json({ success: true, data: getTemplates() });
});

const addTemplate = asyncHandler(async (req, res) => {
  const { name, body_text } = req.body || {};
  if (!name || !body_text) {
    return res.status(400).json({ success: false, message: 'Template name and body_text are required' });
  }
  try {
    res.status(201).json({ success: true, data: createTemplate(req.body) });
  } catch (err) {
    return res.status(400).json({ success: false, message: err.message || 'Could not create template' });
  }
});

const editTemplate = asyncHandler(async (req, res, next) => {
  const row = updateTemplate(parseInt(req.params.id, 10), req.body || {});
  if (!row) return next(new AppError('Template not found', 404));
  res.json({ success: true, data: row });
});

const removeTemplate = asyncHandler(async (req, res, next) => {
  if (!deleteTemplate(parseInt(req.params.id, 10))) return next(new AppError('Template not found', 404));
  res.json({ success: true });
});

const syncTemplates = asyncHandler(async (_req, res) => {
  const status = getWacrmStatus();
  res.json({
    success: true,
    mode: status.syncActive ? 'external_crm' : 'local_only',
    message: status.syncActive
      ? 'Connected to external wacrm. Manage live Meta template approval inside wacrm → Templates.'
      : 'Local mode: connect external wacrm (CRM_SYNC_ENABLED=true) to sync live Meta template statuses.',
    data: getTemplates(),
  });
});

// ── Flows ─────────────────────────────────────────────────────────────────────
const listFlows = asyncHandler(async (_req, res) => {
  res.json({ success: true, data: getFlows(), queue: getPendingAutomationStats() });
});

const addFlow = asyncHandler(async (req, res) => {
  if (!req.body?.name) {
    return res.status(400).json({ success: false, message: 'Flow name is required' });
  }
  res.status(201).json({ success: true, data: createFlow(req.body) });
});

const editFlow = asyncHandler(async (req, res, next) => {
  const row = updateFlow(parseInt(req.params.id, 10), req.body || {});
  if (!row) return next(new AppError('Flow not found', 404));
  res.json({ success: true, data: row });
});

const removeFlow = asyncHandler(async (req, res, next) => {
  if (!deleteFlow(parseInt(req.params.id, 10))) return next(new AppError('Flow not found', 404));
  res.json({ success: true });
});

// ── Automations Cron Drain (fabulacrm.tech contract) ──────────────────────────
const runAutomationsCron = asyncHandler(async (req, res) => {
  const expected = String(process.env.AUTOMATION_CRON_SECRET || '').trim();
  if (!expected) {
    return res.status(503).json({ success: false, message: 'AUTOMATION_CRON_SECRET is not configured' });
  }
  const provided = String(req.headers['x-cron-secret'] || '').trim();
  if (!provided || provided !== expected) {
    return res.status(401).json({ success: false, message: 'Invalid or missing x-cron-secret header' });
  }
  const processed = drainPendingAutomations();
  res.json({ processed });
});

// ── AI Assistant & Knowledge Base ─────────────────────────────────────────────
const fetchAiSettings = asyncHandler(async (_req, res) => {
  res.json({ success: true, data: getAiSettings(), knowledge: getKnowledgeDocs() });
});

const updateAiSettings = asyncHandler(async (req, res) => {
  res.json({ success: true, data: saveAiSettings(req.body || {}) });
});

const addKnowledgeDoc = asyncHandler(async (req, res) => {
  const { title, content } = req.body || {};
  if (!title || !content) {
    return res.status(400).json({ success: false, message: 'Title and content are required' });
  }
  res.status(201).json({ success: true, data: createKnowledgeDoc(req.body) });
});

const removeKnowledgeDoc = asyncHandler(async (req, res, next) => {
  if (!deleteKnowledgeDoc(parseInt(req.params.id, 10))) return next(new AppError('Knowledge doc not found', 404));
  res.json({ success: true });
});

// ── WhatsApp Config & External wacrm Test ─────────────────────────────────────
const fetchWhatsappConfig = asyncHandler(async (_req, res) => {
  res.json({ success: true, data: getWhatsappConfig(), wacrm: getWacrmStatus() });
});

const updateWhatsappConfig = asyncHandler(async (req, res) => {
  res.json({ success: true, data: saveWhatsappConfig(req.body || {}) });
});

const testWacrmConnection = asyncHandler(async (_req, res) => {
  const status = getWacrmStatus();
  if (!status.configured) {
    return res.json({
      success: false,
      reachable: false,
      message: 'Set CRM_SYNC_ENABLED=true, CRM_BASE_URL, and CRM_API_KEY in backend/.env to connect external wacrm.',
      status,
    });
  }
  try {
    const resp = await fetch(`${status.url}/api/v1/contacts`, {
      method: 'GET',
      headers: { Authorization: `Bearer ${String(process.env.CRM_API_KEY || '').trim()}` },
      signal: typeof AbortSignal !== 'undefined' && AbortSignal.timeout ? AbortSignal.timeout(5000) : undefined,
    });
    return res.json({
      success: resp.ok,
      reachable: true,
      httpStatus: resp.status,
      message: resp.ok
        ? `Connected to ${status.url} (HTTP ${resp.status})`
        : `Reached ${status.url}, but API returned HTTP ${resp.status} — verify CRM_API_KEY.`,
      status,
    });
  } catch (err) {
    return res.json({
      success: false,
      reachable: false,
      message: `Could not reach ${status.url}: ${err.message}`,
      status,
    });
  }
});

module.exports = {
  listTemplates, addTemplate, editTemplate, removeTemplate, syncTemplates,
  listFlows, addFlow, editFlow, removeFlow,
  runAutomationsCron,
  fetchAiSettings, updateAiSettings, addKnowledgeDoc, removeKnowledgeDoc,
  fetchWhatsappConfig, updateWhatsappConfig, testWacrmConnection,
};
