/** Centralised, environment-driven configuration for the API. */
const path = require('node:path');
const dotenv = require('dotenv');

// Load .env before reading any values so this module is safe to import first.
dotenv.config({ path: path.resolve(__dirname, '../../.env') });
dotenv.config({ path: path.resolve(__dirname, '../.env') });

const env = (key, fallback) => (process.env[key] ?? fallback);
const intEnv = (key, fallback) => {
  const parsed = Number.parseInt(process.env[key], 10);
  return Number.isFinite(parsed) ? parsed : fallback;
};
const boolEnv = (key, fallback) => env(key, String(fallback)).toLowerCase() === 'true';

/** The secret URL is intentionally server-driven; the client gets a matching VITE_ value. */
function normaliseAdminPath(value) {
  let result = String(value || '/secret-panel-x7k2').trim();
  if (!result.startsWith('/')) result = `/${result}`;
  result = result.replace(/\/+$/, '');
  return result || '/secret-panel-x7k2';
}

const allowedOrigins = env('CLIENT_URL', 'http://localhost:5173')
  .split(',')
  .map((origin) => origin.trim())
  .filter(Boolean);

module.exports = {
  nodeEnv: env('NODE_ENV', 'development'),
  port: intEnv('PORT', 5000),
  jwtSecret: env('JWT_SECRET', 'development-only-secret-change-me'),
  adminPath: normaliseAdminPath(env('ADMIN_PATH', '/secret-panel-x7k2')),
  cookie: {
    httpOnly: true,
    secure: boolEnv('COOKIE_SECURE', false),
    sameSite: env('COOKIE_SAME_SITE', 'strict'),
    maxAge: 8 * 60 * 60 * 1000, // 8 hours
  },
  csrfCookie: {
    httpOnly: false, // readable by the frontend so it can echo the header
    secure: boolEnv('COOKIE_SECURE', false),
    sameSite: env('COOKIE_SAME_SITE', 'strict'),
    maxAge: 12 * 60 * 60 * 1000,
    path: '/',
  },
  allowedOrigins,
  uploadDir: path.resolve(__dirname, '..', env('UPLOAD_DIR', './uploads')),
  login: {
    windowMs: intEnv('LOGIN_WINDOW_MINUTES', 15) * 60 * 1000,
    max: intEnv('LOGIN_MAX_ATTEMPTS', 10),
    threshold: intEnv('LOCKOUT_THRESHOLD', 5),
    lockoutMs: intEnv('LOCKOUT_MINUTES', 15) * 60 * 1000,
  },
};
