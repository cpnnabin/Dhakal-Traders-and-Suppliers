const asyncHandler = require('../utils/asyncHandler');
const AppError = require('../utils/AppError');
const { getWacrmStatus } = require('../services/wacrmService');
const {
  getCrmOverview,
  getDeals, getDealById, createDeal, updateDeal, deleteDeal,
  getTags, createTag, deleteTag, setCustomerTags, getAllCustomerTagMap,
  getQuickReplies, createQuickReply, deleteQuickReply,
  getNotifications, markNotificationRead, markAllNotificationsRead,
  getActivities,
  getWebhooks, createWebhook, deleteWebhook,
  getConversations, getConversationMessages, createConversation, addConversationMessage, updateConversationStatus,
  getBroadcasts, createBroadcast,
  getAutomations, createAutomation, toggleAutomation, deleteAutomation,
  createInventoryOrder, createNotification,
} = require('../models/store');

const overview = asyncHandler(async (req, res) => {
  res.json({ success: true, data: getCrmOverview() });
});

const externalStatus = asyncHandler(async (req, res) => {
  res.json({ success: true, data: getWacrmStatus() });
});

// ── Deals / Pipeline Kanban ───────────────────────────────────────────────────
const listDeals = asyncHandler(async (req, res) => {
  const { stage, search } = req.query;
  const rows = getDeals({ stage, search });
  res.json({ success: true, count: rows.length, data: rows });
});

const addDeal = asyncHandler(async (req, res) => {
  const { title } = req.body || {};
  if (!title || !String(title).trim()) {
    return res.status(400).json({ success: false, message: 'Deal title is required' });
  }
  const deal = createDeal(req.body);
  res.status(201).json({ success: true, data: deal });
});

const editDeal = asyncHandler(async (req, res, next) => {
  const deal = updateDeal(parseInt(req.params.id, 10), req.body || {});
  if (!deal) return next(new AppError('Deal not found', 404));
  res.json({ success: true, data: deal });
});

const removeDeal = asyncHandler(async (req, res, next) => {
  const ok = deleteDeal(parseInt(req.params.id, 10));
  if (!ok) return next(new AppError('Deal not found', 404));
  res.json({ success: true, message: 'Deal deleted' });
});

/**
 * POST /api/crm/deals/:id/convert
 * One-click: converts a CRM deal into a live Sale Order in SQLite & marks stage = 'won'.
 */
const convertDealToOrder = asyncHandler(async (req, res, next) => {
  const deal = getDealById(parseInt(req.params.id, 10));
  if (!deal) return next(new AppError('Deal not found', 404));
  if (!deal.product_id) {
    return res.status(400).json({ success: false, message: 'Assign a product to this deal before converting to an order.' });
  }

  const { order, stockErrors, status } = createInventoryOrder({
    order_type: 'sale',
    customer_id: deal.customer_id || null,
    customerName: deal.customer_name || deal.title,
    customerPhone: deal.customer_phone || '',
    notes: `Converted from CRM Deal #${deal.id}: ${deal.title}`,
    items: [{ product_id: deal.product_id, quantity: deal.quantity || 1 }],
  });

  if (status === 'failed') {
    return res.status(400).json({
      success: false,
      message: 'Could not convert deal: insufficient stock.',
      stockErrors,
      data: order,
    });
  }

  const updatedDeal = updateDeal(deal.id, { stage: 'won', order_id: order.id });
  createNotification({
    kind: 'deal_won',
    title: `Deal Converted to Order #ORD-${String(order.id).padStart(4, '0')}`,
    message: `${deal.title} — Rs. ${order.total}`,
  });

  res.status(201).json({
    success: true,
    message: `Converted to Sale Order #ORD-${String(order.id).padStart(4, '0')}!`,
    data: { deal: updatedDeal, order, stockErrors },
  });
});

// ── Customer Tags ─────────────────────────────────────────────────────────────
const listTags = asyncHandler(async (req, res) => {
  res.json({ success: true, data: getTags(), customerTagMap: getAllCustomerTagMap() });
});

const addTag = asyncHandler(async (req, res) => {
  const { name, color } = req.body || {};
  if (!name || !String(name).trim()) {
    return res.status(400).json({ success: false, message: 'Tag name is required' });
  }
  res.status(201).json({ success: true, data: createTag({ name, color }) });
});

const removeTag = asyncHandler(async (req, res, next) => {
  const ok = deleteTag(parseInt(req.params.id, 10));
  if (!ok) return next(new AppError('Tag not found', 404));
  res.json({ success: true, message: 'Tag deleted' });
});

const updateCustomerTags = asyncHandler(async (req, res) => {
  const customerId = parseInt(req.params.customerId, 10);
  const tagIds = Array.isArray(req.body?.tagIds) ? req.body.tagIds : [];
  res.json({ success: true, data: setCustomerTags(customerId, tagIds) });
});

// ── Quick Replies ─────────────────────────────────────────────────────────────
const listQuickReplies = asyncHandler(async (req, res) => {
  res.json({ success: true, data: getQuickReplies() });
});

const addQuickReply = asyncHandler(async (req, res) => {
  const { title, category, body } = req.body || {};
  if (!title || !body) {
    return res.status(400).json({ success: false, message: 'title and body are required' });
  }
  res.status(201).json({ success: true, data: createQuickReply({ title, category, body }) });
});

const removeQuickReply = asyncHandler(async (req, res, next) => {
  const ok = deleteQuickReply(parseInt(req.params.id, 10));
  if (!ok) return next(new AppError('Quick reply not found', 404));
  res.json({ success: true, message: 'Quick reply deleted' });
});

// ── Notifications & Activities ────────────────────────────────────────────────
const listNotifications = asyncHandler(async (req, res) => {
  res.json({ success: true, data: getNotifications() });
});

const readNotification = asyncHandler(async (req, res) => {
  markNotificationRead(parseInt(req.params.id, 10));
  res.json({ success: true });
});

const readAllNotifications = asyncHandler(async (req, res) => {
  markAllNotificationsRead();
  res.json({ success: true });
});

const listActivities = asyncHandler(async (req, res) => {
  const limit = parseInt(req.query.limit, 10) || 25;
  res.json({ success: true, data: getActivities(limit) });
});

// ── Webhooks ──────────────────────────────────────────────────────────────────
const listWebhooks = asyncHandler(async (req, res) => {
  res.json({ success: true, data: getWebhooks() });
});

const addWebhook = asyncHandler(async (req, res) => {
  const { url, events } = req.body || {};
  if (!url || !String(url).trim()) {
    return res.status(400).json({ success: false, message: 'Webhook URL is required' });
  }
  res.status(201).json({ success: true, data: createWebhook({ url, events }) });
});

const removeWebhook = asyncHandler(async (req, res, next) => {
  const ok = deleteWebhook(parseInt(req.params.id, 10));
  if (!ok) return next(new AppError('Webhook not found', 404));
  res.json({ success: true, message: 'Webhook deleted' });
});

// ── Shared Inbox Conversations ────────────────────────────────────────────────
const listConversations = asyncHandler(async (req, res) => {
  res.json({ success: true, data: getConversations() });
});

const listMessages = asyncHandler(async (req, res) => {
  res.json({ success: true, data: getConversationMessages(parseInt(req.params.id, 10)) });
});

const addConversation = asyncHandler(async (req, res) => {
  res.status(201).json({ success: true, data: createConversation(req.body || {}) });
});

const sendMessage = asyncHandler(async (req, res) => {
  const { body, direction = 'outbound' } = req.body || {};
  if (!body || !String(body).trim()) return res.status(400).json({ success: false, message: 'Message body required' });
  res.status(201).json({ success: true, data: addConversationMessage(parseInt(req.params.id, 10), { direction, body }) });
});

const patchConversation = asyncHandler(async (req, res, next) => {
  const row = updateConversationStatus(parseInt(req.params.id, 10), req.body?.status);
  if (!row) return next(new AppError('Conversation not found or invalid status', 400));
  res.json({ success: true, data: row });
});

// ── Broadcasts ────────────────────────────────────────────────────────────────
const listBroadcasts = asyncHandler(async (req, res) => {
  res.json({ success: true, data: getBroadcasts() });
});

const addBroadcast = asyncHandler(async (req, res) => {
  const { title, tag_name, message } = req.body || {};
  if (!title || !message) return res.status(400).json({ success: false, message: 'title and message required' });
  res.status(201).json({ success: true, data: createBroadcast({ title, tag_name, message }) });
});

// ── Automations ───────────────────────────────────────────────────────────────
const listAutomations = asyncHandler(async (req, res) => {
  res.json({ success: true, data: getAutomations() });
});

const addAutomation = asyncHandler(async (req, res) => {
  const { name, trigger_event, action_type, config_json } = req.body || {};
  if (!name || !trigger_event || !action_type) return res.status(400).json({ success: false, message: 'name, trigger_event, action_type required' });
  res.status(201).json({ success: true, data: createAutomation({ name, trigger_event, action_type, config_json }) });
});

const patchAutomation = asyncHandler(async (req, res, next) => {
  const row = toggleAutomation(parseInt(req.params.id, 10), req.body?.active);
  if (!row) return next(new AppError('Automation not found', 404));
  res.json({ success: true, data: row });
});

const removeAutomation = asyncHandler(async (req, res, next) => {
  if (!deleteAutomation(parseInt(req.params.id, 10))) return next(new AppError('Automation not found', 404));
  res.json({ success: true });
});

module.exports = {
  overview,
  externalStatus,
  listDeals, addDeal, editDeal, removeDeal, convertDealToOrder,
  listTags, addTag, removeTag, updateCustomerTags,
  listQuickReplies, addQuickReply, removeQuickReply,
  listNotifications, readNotification, readAllNotifications,
  listActivities,
  listWebhooks, addWebhook, removeWebhook,
  listConversations, listMessages, addConversation, sendMessage, patchConversation,
  listBroadcasts, addBroadcast,
  listAutomations, addAutomation, patchAutomation, removeAutomation,
};
