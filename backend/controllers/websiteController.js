const asyncHandler = require('../utils/asyncHandler');
const AppError = require('../utils/AppError');
const websiteModel = require('../models/store');
const siteContentDb = require('../models/siteContentDb');
const {
  getTeamMembers,
  createTeamMember,
  updateTeamMember,
  deleteTeamMember,
  reorderTeamMembers,
} = require('../models/inventoryDb');
const { processAndStoreImage } = require('../utils/upload');
const { syncContactToWacrm } = require('../services/wacrmService');
const {
  getWebsiteData,
  getProducts,
  getServices,
  getGallery,
  createContact,
  getContacts,
  deleteContact,
  createInquiry,
  getInquiries,
  deleteInquiry,
} = require('../models/store');

/**
 * GET /api/website
 * Returns full public website payload (site info, products, services, gallery).
 */
const getWebsite = asyncHandler(async (req, res) => {
  const data = getWebsiteData();
  res.json({
    success: true,
    data,
  });
});

/**
 * GET /api/website/products
 */
const listProducts = asyncHandler(async (req, res) => {
  const items = getProducts();
  res.json({
    success: true,
    count: items.length,
    data: items,
  });
});

/**
 * GET /api/website/services
 */
const listServices = asyncHandler(async (req, res) => {
  const items = getServices();
  res.json({
    success: true,
    count: items.length,
    data: items,
  });
});

/**
 * GET /api/website/gallery
 */
const listGallery = asyncHandler(async (req, res) => {
  const items = getGallery();
  res.json({
    success: true,
    count: items.length,
    data: items,
  });
});

/**
 * POST /api/website/contacts
 * Public contact form submission.
 */
const submitContact = asyncHandler(async (req, res) => {
  const { name, email, phone, subject, message } = req.body;
  const contact = createContact({
    name,
    email: email || '',
    phone: phone || '',
    subject,
    message,
    createdAt: new Date().toISOString(),
  });

  syncContactToWacrm({
    name,
    phone: phone || '',
    email: email || '',
    source: 'website_contact',
    notes: `${subject}: ${message}`,
  });

  res.status(201).json({
    success: true,
    data: contact,
  });
});

/**
 * GET /api/website/contacts
 * Protected endpoint for viewing submitted contact messages.
 */
const listContacts = asyncHandler(async (req, res) => {
  const items = getContacts();
  res.json({
    success: true,
    count: items.length,
    data: items,
  });
});

/**
 * PATCH /api/website/contacts/:id
 * Protected: update contact message status (pending / contacted / resolved).
 */
const updateContact = asyncHandler(async (req, res, next) => {
  const id = parseInt(req.params.id, 10);
  const { status } = req.body || {};
  if (!status || !['pending', 'contacted', 'resolved'].includes(status)) {
    return next(new AppError('Invalid or missing status', 400));
  }
  const contact = websiteModel.updateContact(id, { status });
  if (!contact) return next(new AppError('Contact message not found', 404));
  res.json({ success: true, data: contact });
});

/**
 * DELETE /api/website/contacts/:id
 * Protected endpoint for deleting a contact message.
 */
const removeContact = asyncHandler(async (req, res, next) => {
  const id = parseInt(req.params.id, 10);
  const deleted = deleteContact(id);
  if (!deleted) {
    return next(new AppError('Contact message not found', 404));
  }

  res.json({
    success: true,
    message: 'Contact message deleted',
  });
});

/**
 * POST /api/website/inquiries
 * Public website product order / quote request submission.
 */
const submitInquiry = asyncHandler(async (req, res) => {
  const {
    productName,
    qty,
    customerName,
    customerPhone,
    customerEmail,
    address,
    note,
  } = req.body;

  const inquiry = createInquiry({
    productName,
    qty: parseInt(qty, 10),
    customerName,
    customerPhone,
    customerEmail: customerEmail || '',
    address: address || '',
    note: note || '',
    status: 'pending',
    createdAt: new Date().toISOString(),
  });

  syncContactToWacrm({
    name: customerName,
    phone: customerPhone,
    email: customerEmail || '',
    address: address || '',
    source: 'website_inquiry',
    notes: `Inquiry for ${productName} (Qty: ${qty})${note ? ` — ${note}` : ''}`,
  });

  res.status(201).json({
    success: true,
    data: inquiry,
  });
});

/**
 * GET /api/website/inquiries
 * Protected endpoint for viewing product inquiry requests.
 */
const listInquiries = asyncHandler(async (req, res) => {
  const items = getInquiries();
  res.json({
    success: true,
    count: items.length,
    data: items,
  });
});

/**
 * PATCH /api/website/inquiries/:id
 * Protected: update inquiry status (pending / contacted / converted / closed).
 */
const updateInquiry = asyncHandler(async (req, res, next) => {
  const id = parseInt(req.params.id, 10);
  const { status } = req.body || {};
  if (!status || !['pending', 'contacted', 'converted', 'closed'].includes(status)) {
    return next(new AppError('Invalid or missing status', 400));
  }
  const inquiry = websiteModel.updateInquiry(id, { status });
  if (!inquiry) return next(new AppError('Inquiry not found', 404));
  res.json({ success: true, data: inquiry });
});

/**
 * DELETE /api/website/inquiries/:id
 * Protected endpoint for deleting a product inquiry request.
 */
const removeInquiry = asyncHandler(async (req, res, next) => {
  const id = parseInt(req.params.id, 10);
  const deleted = deleteInquiry(id);
  if (!deleted) {
    return next(new AppError('Inquiry not found', 404));
  }

  res.json({
    success: true,
    message: 'Inquiry deleted',
  });
});

/**
 * GET /api/website/site-settings
 * Public read of site branding + owner settings (logo, owner photo, about).
 */
const getSiteSettings = asyncHandler(async (_req, res) => {
  const settings = websiteModel.getEffectiveSiteSettings();
  res.json({
    success: true,
    data: settings ?? null,
  });
});

/**
 * PATCH/PUT /api/website/site-settings
 * Protected: update site branding + owner settings.
 */
const updateSiteSettings = asyncHandler(async (req, res) => {
  websiteModel.updateSiteSettings(req.body);
  const settings = websiteModel.getEffectiveSiteSettings();
  res.json({
    success: true,
    data: settings,
  });
});

/**
 * POST /api/website/upload-image
 * Protected: upload a single image file (logo / owner photo / product image).
 * Validates real file type from bytes, converts to WebP, strips metadata,
 * tracks the file in the media table. Returns the public URL.
 */
const uploadImage = asyncHandler(async (req, res, next) => {
  if (!req.file || !req.file.buffer) {
    return next(new AppError('No image file uploaded', 400));
  }
  try {
    const media = await processAndStoreImage(
      req.file.buffer,
      req.file.originalname,
      req.user ? req.user.id : null,
    );
    const url = `${req.protocol}://${req.get('host')}${media.url}`;
    res.status(201).json({
      success: true,
      url,
      mediaId: media.id,
      filename: media.filename,
      mime: media.mime,
      sizeBytes: media.size_bytes,
    });
  } catch (err) {
    return next(new AppError(err.message || 'Image upload failed', 400));
  }
});

/**
 * GET /api/website/team
 * Protected: list team members (admin).
 */
const listTeamMembers = asyncHandler(async (_req, res) => {
  const rows = getTeamMembers();
  res.json({ success: true, count: rows.length, data: rows });
});

/**
 * POST /api/website/team
 * Protected: create a team member (admin).
 */
const createTeamMemberCtrl = asyncHandler(async (req, res) => {
  const row = createTeamMember(req.body || {});
  res.status(201).json({ success: true, data: row });
});

/**
 * PATCH /api/website/team/:id
 * Protected: update a team member (admin).
 */
const updateTeamMemberCtrl = asyncHandler(async (req, res, next) => {
  const row = updateTeamMember(parseInt(req.params.id, 10), req.body || {});
  if (!row) return next(new AppError('Team member not found', 404));
  res.json({ success: true, data: row });
});

/**
 * DELETE /api/website/team/:id
 * Protected: delete a team member (admin).
 */
const deleteTeamMemberCtrl = asyncHandler(async (req, res, next) => {
  const ok = deleteTeamMember(parseInt(req.params.id, 10));
  if (!ok) return next(new AppError('Team member not found', 404));
  res.json({ success: true, message: 'Team member deleted' });
});

/**
 * PATCH /api/website/team/reorder
 * Protected: reorder team members (admin). Body: { ids: [..] }
 */
const reorderTeamMembersCtrl = asyncHandler(async (req, res, next) => {
  const { ids } = req.body || {};
  if (!Array.isArray(ids)) {
    return next(new AppError('ids array is required', 400));
  }
  const rows = reorderTeamMembers(ids);
  res.json({ success: true, data: rows });
});

/**
 * GET /api/website/sections
 * Public read of editable homepage sections: hubSlides, faqs, gallery, location.
 */
const getSiteSections = asyncHandler(async (_req, res) => {
  res.json({ success: true, data: siteContentDb.getAllSections() });
});

/**
 * PUT /api/website/sections/:key
 * Protected: save one editable homepage section (hubSlides | faqs | gallery | location).
 */
const updateSiteSection = asyncHandler(async (req, res, next) => {
  const { key } = req.params;
  if (!siteContentDb.ALLOWED_KEYS.includes(key)) {
    return next(new AppError(`Invalid section key: ${key}`, 400));
  }
  const payload = req.body?.value !== undefined ? req.body.value : req.body;
  const saved = siteContentDb.saveSection(key, payload);
  res.json({ success: true, data: saved, all: siteContentDb.getAllSections() });
});

module.exports = {
  getWebsite,
  listProducts,
  listServices,
  listGallery,
  getSiteSettings,
  updateSiteSettings,
  getSiteSections,
  updateSiteSection,
  uploadImage,
  submitContact,
  listContacts,
  updateContact,
  removeContact,
  submitInquiry,
  listInquiries,
  updateInquiry,
  removeInquiry,
  listTeamMembers,
  createTeamMember: createTeamMemberCtrl,
  updateTeamMember: updateTeamMemberCtrl,
  deleteTeamMember: deleteTeamMemberCtrl,
  reorderTeamMembers: reorderTeamMembersCtrl,
};
