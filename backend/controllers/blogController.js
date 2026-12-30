const asyncHandler = require('../utils/asyncHandler');
const AppError = require('../utils/AppError');
const {
  getBlogArticles,
  getBlogArticleBySlug,
  createBlogArticle,
  updateBlogArticle,
  deleteBlogArticle,
} = require('../models/blogDb');

const listArticles = asyncHandler(async (req, res) => {
  const { cat, all } = req.query;
  const rows = getBlogArticles({ cat, includeUnpublished: all === '1' || all === 'true' });
  res.json({ success: true, count: rows.length, data: rows });
});

const getArticle = asyncHandler(async (req, res, next) => {
  const item = getBlogArticleBySlug(req.params.slug);
  if (!item) return next(new AppError('Article not found', 404));
  res.json({ success: true, data: item });
});

const addArticle = asyncHandler(async (req, res) => {
  const { titleNe, titleEn } = req.body || {};
  if (!String(titleNe || titleEn || '').trim()) {
    return res.status(400).json({ success: false, message: 'Article title is required' });
  }
  const created = createBlogArticle(req.body);
  res.status(201).json({ success: true, data: created });
});

const editArticle = asyncHandler(async (req, res, next) => {
  const updated = updateBlogArticle(parseInt(req.params.id, 10), req.body || {});
  if (!updated) return next(new AppError('Article not found', 404));
  res.json({ success: true, data: updated });
});

const removeArticle = asyncHandler(async (req, res, next) => {
  const ok = deleteBlogArticle(parseInt(req.params.id, 10));
  if (!ok) return next(new AppError('Article not found', 404));
  res.json({ success: true, message: 'Article deleted' });
});

module.exports = { listArticles, getArticle, addArticle, editArticle, removeArticle };
