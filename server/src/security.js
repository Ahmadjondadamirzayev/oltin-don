/** Authentication, cookie and CSRF helpers. */
const crypto = require('node:crypto');
const jwt = require('jsonwebtoken');
const config = require('./config');
const { get } = require('./db');
const { t } = require('./i18n');

const TOKEN_COOKIE = 'hb_admin_token';
const CSRF_COOKIE = 'hb_csrf_token';
const SAFE_METHODS = new Set(['GET', 'HEAD', 'OPTIONS']);

/** Ensure every API visitor has a CSRF token cookie and response header. */
function provideCsrfToken(req, res, next) {
  if (!req.cookies || !req.cookies[CSRF_COOKIE]) {
    const token = crypto.randomBytes(32).toString('hex');
    res.cookie(CSRF_COOKIE, token, config.csrfCookie);
    req.cookies = { ...(req.cookies || {}), [CSRF_COOKIE]: token };
  }
  req.csrfToken = req.cookies[CSRF_COOKIE];
  res.setHeader('X-CSRF-Token', req.csrfToken);
  next();
}

/** Double-submit cookie check for every state-changing API request. */
function requireCsrf(req, res, next) {
  if (SAFE_METHODS.has(req.method)) return next();
  const cookie = req.cookies?.[CSRF_COOKIE] || '';
  const header = req.get('x-csrf-token') || '';
  if (!cookie || !header || cookie.length !== header.length) {
    return res.status(403).json({ error: t('validation.csrf') });
  }
  const a = Buffer.from(cookie);
  const b = Buffer.from(header);
  if (!crypto.timingSafeEqual(a, b)) {
    return res.status(403).json({ error: t('validation.csrf') });
  }
  return next();
}

function setAdminCookie(res, admin) {
  const token = jwt.sign(
    { sub: admin.id, username: admin.username },
    config.jwtSecret,
    { expiresIn: '8h', issuer: 'hearth-and-bean-admin' }
  );
  res.cookie(TOKEN_COOKIE, token, config.cookie);
}

function clearAdminCookie(res) {
  res.clearCookie(TOKEN_COOKIE, {
    httpOnly: true,
    secure: config.cookie.secure,
    sameSite: config.cookie.sameSite,
    path: '/',
  });
}

/** Protect every admin API route. */
function adminRequired(req, res, next) {
  const token = req.cookies?.[TOKEN_COOKIE];
  if (!token) return res.status(401).json({ error: t('validation.unauthorized') });
  try {
    const payload = jwt.verify(token, config.jwtSecret, { issuer: 'hearth-and-bean-admin' });
    const admin = get('SELECT id, username FROM admins WHERE id = ?', payload.sub);
    if (!admin) return res.status(401).json({ error: t('validation.unauthorized') });
    req.admin = admin;
    return next();
  } catch {
    clearAdminCookie(res);
    return res.status(401).json({ error: t('validation.sessionExpired') });
  }
}

module.exports = {
  TOKEN_COOKIE,
  CSRF_COOKIE,
  provideCsrfToken,
  requireCsrf,
  setAdminCookie,
  clearAdminCookie,
  adminRequired,
};
