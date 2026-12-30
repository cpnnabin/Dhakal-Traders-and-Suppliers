const express = require('express');
const router = express.Router();
const { getBlogArticleBySlug } = require('../models/blogDb');

const DEFAULT_BLOG_HUB = {
  title: 'ब्लग, संकलन अपडेट र सूचनाहरू | Dhakal Traders & Suppliers',
  description:
    'टिमुर गाइड, किवी खेती रिपोर्ट, किसान कार्यशाला, ढुवानी तालिका र थोक मूल्य बुलेटिनहरू एकै ठाउँमा।',
  image: '/images/timur-fresh-branch.jpg',
  type: 'website',
};

const esc = (s) =>
  String(s || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

const renderOgHtml = (req, meta, targetPath) => {
  const origin = (process.env.SITE_ORIGIN || `${req.protocol}://${req.get('host')}`).replace(/\/+$/, '');
  const fullUrl = `${origin}${targetPath}`;
  const fullImage = /^https?:\/\//i.test(meta.image) ? meta.image : `${origin}${meta.image}`;
  return `<!doctype html>
<html lang="ne">
<head>
  <meta charset="utf-8" />
  <title>${esc(meta.title)}</title>
  <meta name="description" content="${esc(meta.description)}" />
  <meta property="og:type" content="${esc(meta.type)}" />
  <meta property="og:site_name" content="Dhakal Traders &amp; Suppliers" />
  <meta property="og:locale" content="ne_NP" />
  <meta property="og:title" content="${esc(meta.title)}" />
  <meta property="og:description" content="${esc(meta.description)}" />
  <meta property="og:url" content="${esc(fullUrl)}" />
  <meta property="og:image" content="${esc(fullImage)}" />
  <meta property="og:image:width" content="1200" />
  <meta property="og:image:height" content="630" />
  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:title" content="${esc(meta.title)}" />
  <meta name="twitter:description" content="${esc(meta.description)}" />
  <meta name="twitter:image" content="${esc(fullImage)}" />
  <meta http-equiv="refresh" content="0;url=${esc(targetPath)}" />
</head>
<body>
  <p>Redirecting to <a href="${esc(targetPath)}">${esc(meta.title)}</a>...</p>
</body>
</html>`;
};

router.get('/share/blog', (req, res) => {
  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  res.send(renderOgHtml(req, DEFAULT_BLOG_HUB, '/blog'));
});

router.get('/share/blog/:slug', (req, res) => {
  const slug = String(req.params.slug || '').toLowerCase();
  const article = getBlogArticleBySlug(slug);
  const meta = article
    ? {
        title: `${article.titleNe || article.titleEn} | Dhakal Traders`,
        description: article.excerptNe || article.excerptEn || DEFAULT_BLOG_HUB.description,
        image: article.img || DEFAULT_BLOG_HUB.image,
        type: 'article',
      }
    : DEFAULT_BLOG_HUB;
  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  res.send(renderOgHtml(req, meta, article ? `/blog/${article.slug}` : '/blog'));
});

module.exports = router;
