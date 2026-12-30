const express = require('express');
const { protect } = require('../middleware/auth');
const {
  getPublicSeo,
  listKeywords,
  saveSettings,
  addKeyword,
  bulkAddKeywords,
  editKeyword,
  removeKeyword,
  getRobotsTxt,
  getSitemapXml,
  getLlmsTxt,
  getLlmsFullTxt,
} = require('../controllers/seoController');

const apiRouter = express.Router();
apiRouter.get('/', getPublicSeo);
apiRouter.get('/keywords', listKeywords);
apiRouter.put('/settings', protect, saveSettings);
apiRouter.post('/keywords', protect, addKeyword);
apiRouter.post('/keywords/bulk', protect, bulkAddKeywords);
apiRouter.patch('/keywords/:id', protect, editKeyword);
apiRouter.delete('/keywords/:id', protect, removeKeyword);

const rootRouter = express.Router();
rootRouter.get('/robots.txt', getRobotsTxt);
rootRouter.get('/sitemap.xml', getSitemapXml);
rootRouter.get('/llms.txt', getLlmsTxt);
rootRouter.get('/llms-full.txt', getLlmsFullTxt);

module.exports = { apiRouter, rootRouter };
