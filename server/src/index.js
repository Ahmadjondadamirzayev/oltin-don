/** Express API entry point. */
const path = require('node:path');
const fs = require('node:fs');
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const cookieParser = require('cookie-parser');
const config = require('./config'); // loads .env before reading configuration
const { t } = require('./i18n');
const { provideCsrfToken, requireCsrf } = require('./security');
const publicRoutes = require('./routes/public');
const adminRoutes = require('./routes/admin');

const app = express();
app.disable('x-powered-by');
app.set('trust proxy', 1);

app.use(helmet({
  // The SPA loads remote images and uses a few inline styles for animations.
  contentSecurityPolicy: false,
  crossOriginEmbedderPolicy: false,
}));

// CORS is only relevant to the API; static assets are same-origin by design.
const sameOriginHosts = [
  `localhost:${config.port}`,
  `127.0.0.1:${config.port}`,
  `0.0.0.0:${config.port}`,
];
app.use('/api', cors({
  origin(origin, callback) {
    if (!origin || config.allowedOrigins.includes(origin)) return callback(null, true);
    let host = '';
    try {
      host = new URL(origin).host;
    } catch {
      /* malformed origin */
    }
    if (sameOriginHosts.includes(host)) return callback(null, true);
    const error = new Error('Not allowed by CORS');
    error.status = 403;
    return callback(error);
  },
  credentials: true,
  exposedHeaders: ['X-CSRF-Token'],
}));

app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true, limit: '1mb' }));
app.use(cookieParser());

// Locally uploaded pictures are public static assets.
app.use('/uploads', express.static(config.uploadDir, { maxAge: '7d' }));

// Every API call receives a CSRF cookie; mutations must echo it in a header.
app.use('/api', provideCsrfToken, requireCsrf);

app.use('/api', publicRoutes);
app.use('/api/admin', adminRoutes);

const distDir = path.resolve(__dirname, '../../client/dist');
let cachedIndex = null;

function getIndexHtml() {
  if (cachedIndex !== null) return cachedIndex;
  const file = path.join(distDir, 'index.html');
  cachedIndex = fs.existsSync(file) ? fs.readFileSync(file, 'utf8') : null;
  return cachedIndex;
}

const isSecretPath = (requestPath) =>
  requestPath === config.adminPath || requestPath.startsWith(`${config.adminPath}/`);

/** Serve the SPA, adding noindex headers/tags only on the private path. */
function serveSpa(req, res, status = 200) {
  const html = getIndexHtml();
  if (!html) {
    return res.status(status).type('html').send('<!doctype html><title>404</title>');
  }
  if (isSecretPath(req.path)) {
    res.setHeader('X-Robots-Tag', 'noindex, nofollow');
    return res.status(status).type('html').send(
      html.replace('</head>', '<meta name="robots" content="noindex, nofollow"></head>')
    );
  }
  return res.status(status).type('html').send(html);
}

/**
 * Any other administrator-looking URL behaves exactly like an unknown page:
 * the normal React 404 screen, with a 404 status and no hints about the real path.
 */
const adminLikePath = /^\/(admin|administrator|administratorpanel|adminpanel|wp-admin|dashboard|panel|secret|manage|control)(?:[-/]|$)/i;
app.use((req, res, next) => {
  if (adminLikePath.test(req.path) && !isSecretPath(req.path)) {
    return serveSpa(req, res, 404);
  }
  return next();
});

if (fs.existsSync(distDir)) {
  app.use(express.static(distDir, { index: false, maxAge: '1h' }));
  app.get('*', (req, res) => {
    if (req.path.startsWith('/api/')) {
      res.status(404).json({ error: t('validation.notFound') });
      return;
    }
    serveSpa(req, res, adminLikePath.test(req.path) && !isSecretPath(req.path) ? 404 : 200);
  });
} else {
  app.use('/api', (_req, res) => res.status(404).json({ error: t('validation.notFound') }));
}

/** Centralised error handler with Uzbek, user-safe messages. */
app.use((error, _req, res, _next) => {
  if (error.code === 'LIMIT_FILE_SIZE') {
    return res.status(400).json({ error: t('validation.uploadSize') });
  }
  if (error.name === 'MulterError') {
    return res.status(400).json({ error: t('validation.uploadType') });
  }
  if (error.status && error.message) {
    return res.status(error.status).json({ error: error.message });
  }
  console.error('[api-error]', error);
  return res.status(500).json({ error: t('notify.saveError') });
});

const server = app.listen(config.port, '0.0.0.0', () => {
  console.log(`API ready on http://localhost:${config.port}`);
});

module.exports = { app, server };
