const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const { requireAdmin } = require('../middleware/roles');
const { upload } = require('../utils/upload');
const {
  getWebsite,
  listProducts,
  listServices,
  listGallery,
  getSiteSettings,
  updateSiteSettings,
  getSiteSections,
  updateSiteSection,
  uploadImage,
  updateInquiry,
  listTeamMembers,
  createTeamMember,
  updateTeamMember,
  deleteTeamMember,
  reorderTeamMembers,
  submitContact,
  listContacts,
  updateContact,
  removeContact,
  submitInquiry,
  listInquiries,
  removeInquiry,
} = require('../controllers/websiteController');
const {
  contactValidation,
  inquiryValidation,
  validate,
} = require('../middleware/validate');

// Public website content routes
router.get('/', getWebsite);
router.get('/products', listProducts);
router.get('/services', listServices);
router.get('/gallery', listGallery);

// Public site branding + owner settings (logo, owner photo, about)
router.get('/site-settings', getSiteSettings);

// Protected: site branding + owner settings (logo, owner photo, about)
router.patch('/site-settings', protect, updateSiteSettings);
router.put('/site-settings', protect, updateSiteSettings);

// Editable homepage sections: hubSlides, faqs, gallery, location
router.get('/sections', getSiteSections);
router.put('/sections/:key', protect, updateSiteSection);
router.patch('/sections/:key', protect, updateSiteSection);

// Protected: team members (admin only)
router.get('/team', protect, requireAdmin, listTeamMembers);
router.post('/team', protect, requireAdmin, createTeamMember);
router.patch('/team/reorder', protect, requireAdmin, reorderTeamMembers);
router.patch('/team/:id', protect, requireAdmin, updateTeamMember);
router.delete('/team/:id', protect, requireAdmin, deleteTeamMember);

// Protected: single image upload (logo / owner photo / product image)
router.post('/upload-image', protect, upload.single('file'), uploadImage);

// Public contact & product quote/order inquiry forms
router.post('/contacts', contactValidation, validate, submitContact);
router.post('/inquiries', inquiryValidation, validate, submitInquiry);

// Protected management routes (requires JWT token)
router.get('/contacts', protect, listContacts);
router.patch('/contacts/:id', protect, updateContact);
router.delete('/contacts/:id', protect, removeContact);
router.get('/inquiries', protect, listInquiries);
router.patch('/inquiries/:id', protect, updateInquiry);
router.delete('/inquiries/:id', protect, removeInquiry);

module.exports = router;
