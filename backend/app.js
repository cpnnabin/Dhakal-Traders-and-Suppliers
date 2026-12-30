const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '.env') });

const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
const rateLimit = require('express-rate-limit');

const authRoutes = require('./routes/authRoutes');
const taskRoutes = require('./routes/taskRoutes');
const websiteRoutes = require('./routes/websiteRoutes');
const inventoryRoutes = require('./routes/inventoryRoutes');
const crmRoutes = require('./routes/crmRoutes');
const adminRoutes = require('./routes/adminRoutes');
const docsRoutes = require('./routes/docsRoutes');
const ogRoutes = require('./routes/ogRoutes');
const blogRoutes = require('./routes/blogRoutes');
const { apiRouter: seoApiRoutes, rootRouter: seoRootRoutes } = require('./routes/seoRoutes');
const { refreshAccessToken } = require('./controllers/authController');
const { notFound, errorHandler } = require('./middleware/errorHandler');

const app = express();

// Trust proxy (useful behind load balancers / rate-limit keying)
app.set('trust proxy', 1);

// ─── Security headers (helmet-like) ───────────────────────────────────────────
app.use((_req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('Referrer-Policy', 'no-referrer');
  res.setHeader(
    'Content-Security-Policy',
    "default-src 'self'; img-src 'self' data: https:; style-src 'self' 'unsafe-inline'; script-src 'self'; connect-src 'self';",
  );
  next();
});

// ─── CORS — restrict to the frontend origin in production ─────────────────────
const allowedOrigin =
  process.env.CORS_ORIGIN ||
  (process.env.NODE_ENV === 'production' ? 'https://yourdomain.com.np' : '*');
app.use(
  cors({
    origin: allowedOrigin,
    credentials: true,
  }),
);

// ─── Body limits — 413 for oversized JSON ─────────────────────────────────────
app.use(express.json({ limit: '250kb' }));
app.use(express.urlencoded({ extended: true, limit: '250kb' }));

// ─── Rate limiting ────────────────────────────────────────────────────────────
const createLimiter = (windowMs, max, message) =>
  rateLimit({
    windowMs,
    max,
    standardHeaders: true,
    legacyHeaders: false,
    message: { success: false, message },
  });

const isDev = process.env.NODE_ENV !== 'production';
const authLimiter = createLimiter(
  60 * 1000,
  isDev ? 60 : 10,
  'Too many attempts, please try again later.',
);
const generalLimiter = createLimiter(
  60 * 1000,
  isDev ? 1000 : 120,
  'Too many requests, please slow down.',
);

// Apply strict rate limiting to auth endpoints
app.use('/api/auth/login', authLimiter);
app.use('/api/auth/register', authLimiter);

// General rate limit for API routes
app.use('/api/', generalLimiter);

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Serve uploaded website assets (logo, owner photo, product images)
app.use('/uploads', express.static(path.join(__dirname, 'data', 'uploads')));

// Routes
app.use('/', docsRoutes);
app.use('/', ogRoutes);
app.use('/', seoRootRoutes);
app.post('/api/token/refresh', refreshAccessToken);
app.use('/api/auth', authRoutes);
app.use('/api/tasks', taskRoutes);
app.use('/api/website', websiteRoutes);
app.use('/api/inventory', inventoryRoutes);
app.use('/api/crm', crmRoutes);
app.use('/api/blog', blogRoutes);
app.use('/api/seo', seoApiRoutes);
app.use('/api/admin', adminRoutes);

// 404 handler
app.use(notFound);

// Global error handler
app.use(errorHandler);

module.exports = app;
