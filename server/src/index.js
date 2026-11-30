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
  requestPath === config.adminPath ||
