const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const {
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
} = require('../controllers/crmController');
const {
  listTemplates, addTemplate, editTemplate, removeTemplate, syncTemplates,
  listFlows, addFlow, editFlow, removeFlow,
  runAutomationsCron,
  fetchAiSettings, updateAiSettings, addKnowledgeDoc, removeKnowledgeDoc,
  fetchWhatsappConfig, updateWhatsappConfig, testWacrmConnection,
} = require('../controllers/crmExtraController');

// Cron endpoint authenticated via `x-cron-secret` header (fabulacrm.tech contract)
router.get('/automations/cron', runAutomationsCron);

// All remaining CRM endpoints require JWT access token authentication
router.use(protect);

router.get('/overview', overview);
router.get('/external-status', externalStatus);
router.post('/wacrm/test', testWacrmConnection);

router.get('/deals', listDeals);
router.post('/deals', addDeal);
router.patch('/deals/:id', editDeal);
router.delete('/deals/:id', removeDeal);
router.post('/deals/:id/convert', convertDealToOrder);

router.get('/tags', listTags);
router.post('/tags', addTag);
router.delete('/tags/:id', removeTag);
router.put('/customers/:customerId/tags', updateCustomerTags);

router.get('/quick-replies', listQuickReplies);
router.post('/quick-replies', addQuickReply);
router.delete('/quick-replies/:id', removeQuickReply);

router.get('/notifications', listNotifications);
router.patch('/notifications/:id/read', readNotification);
router.post('/notifications/read-all', readAllNotifications);

router.get('/activities', listActivities);

router.get('/webhooks', listWebhooks);
router.post('/webhooks', addWebhook);
router.delete('/webhooks/:id', removeWebhook);

router.get('/conversations', listConversations);
router.post('/conversations', addConversation);
router.get('/conversations/:id/messages', listMessages);
router.post('/conversations/:id/messages', sendMessage);
router.patch('/conversations/:id', patchConversation);

router.get('/broadcasts', listBroadcasts);
router.post('/broadcasts', addBroadcast);

router.get('/automations', listAutomations);
router.post('/automations', addAutomation);
router.patch('/automations/:id', patchAutomation);
router.delete('/automations/:id', removeAutomation);

// Extended wacrm modules (Templates, Flows, AI Assistant & KB, WhatsApp Settings)
router.get('/templates', listTemplates);
router.post('/templates/sync', syncTemplates);
router.post('/templates', addTemplate);
router.patch('/templates/:id', editTemplate);
router.delete('/templates/:id', removeTemplate);

router.get('/flows', listFlows);
router.post('/flows', addFlow);
router.patch('/flows/:id', editFlow);
router.delete('/flows/:id', removeFlow);

router.get('/ai', fetchAiSettings);
router.put('/ai', updateAiSettings);
router.post('/ai/knowledge', addKnowledgeDoc);
router.delete('/ai/knowledge/:id', removeKnowledgeDoc);

router.get('/whatsapp-config', fetchWhatsappConfig);
router.put('/whatsapp-config', updateWhatsappConfig);

module.exports = router;
