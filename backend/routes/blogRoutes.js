const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const {
  listArticles,
  getArticle,
  addArticle,
  editArticle,
  removeArticle,
} = require('../controllers/blogController');

// Public read routes
router.get('/', listArticles);
router.get('/:slug', getArticle);

// Protected cPanel CRUD routes
router.post('/', protect, addArticle);
router.patch('/:id', protect, editArticle);
router.put('/:id', protect, editArticle);
router.delete('/:id', protect, removeArticle);

module.exports = router;
