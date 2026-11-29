/** Protected admin API: dashboard, catalogue, bookings, messages, media and settings. */
const express = require('express');
const bcrypt = require('bcryptjs');
const rateLimit = require('express-rate-limit');
const config = require('../config');
const { all, get, run, getSettings, saveSettings } = require('../db');
const { t } = require('../i18n');
const {
  adminRequired, setAdminCookie, clearAdminCookie,
} = require('../security');
const { upload, publicUrl } = require('../upload');
const {
  clean, asBool, validateLogin, validatePasswordChange, validateMenuItem,
  validateCategory, validateReview, validateSettings, rejectIfInvalid,
} = require('../validation');

const router = express.Router();
const DUMMY_HASH = bcrypt.hashSync('unused-dummy-password', 12);

/** Small async wrapper so route errors reach the central error handler. */
const safe = (handler) => (req, res, next) =>
  Promise.resolve(handler(req, res, next)).catch(next);

const isUniqueError = (error) =>
  String(error?.message || '').includes('UNIQUE constraint failed');
const isForeignKeyError = (error) =>
  String(error?.message || '').includes('FOREIGN KEY constraint failed');

const parseTags = (tags) => {
  try {
    return JSON.parse(tags || '[]');
  } catch {
    return [];
  }
};

const formatItem = (row) => ({ ...row, tags: parseTags(row.tags) });

const respondWithDbError = (res, error) => {
  if (isUniqueError(error)) {
    return res.status(400).json({ error: t('validation.duplicate') });
  }
  if (isForeignKeyError(error)) {
    return res.status(400).json({ error: t('validation.generic') });
  }
  return res.status(500).json({ error: t('notify.saveError') });
};

// ---------------------------------------------------------------------------
// Authentication (public routes inside this router)
// ---------------------------------------------------------------------------
const loginLimiter = rateLimit({
  windowMs: config.login.windowMs,
  limit: config.login.max,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  skipSuccessfulRequests: true,
  handler: (_req, res) => res.status(429).json({ error: t('validation.rateLimited') }),
});

router.post('/login', loginLimiter, safe(async (req, res) => {
  const result = validateLogin(req.body || {});
  if (rejectIfInvalid(res, result)) return;

  const admin = get('SELECT * FROM admins WHERE username = ?', result.value.username);
  const now = Date.now();

  if (admin?.locked_until && admin.locked_until > now) {
    const minutes = Math.max(1, Math.ceil((admin.locked_until - now) / 60000));
    res.status(423).json({ error: t('validation.locked', { minutes }) });
    return;
  }
  if (admin?.locked_until && admin.locked_until <= now) {
    run('UPDATE admins SET failed_attempts = 0, locked_until = NULL WHERE id = ?', admin.id);
  }

  const hash = admin?.password_hash || DUMMY_HASH;
  const valid = await bcrypt.compare(result.value.password, hash);

  if (!admin || !valid) {
    if (admin) {
      const attempts = (admin.failed_attempts || 0) + 1;
      if (attempts >= config.login.threshold) {
        run('UPDATE admins SET failed_attempts = 0, locked_until = ? WHERE id = ?', now + config.login.lockoutMs, admin.id);
        res.status(423).json({
          error: t('validation.locked', { minutes: Math.ceil(config.login.lockoutMs / 60000) }),
        });
        return;
      }
      run('UPDATE admins SET failed_attempts = ? WHERE id = ?', attempts, admin.id);
    }
    res.status(401).json({ error: t('validation.loginFailed') });
    return;
  }

  run('UPDATE admins SET failed_attempts = 0, locked_until = NULL WHERE id = ?', admin.id);
  setAdminCookie(res, admin);
  res.json({ id: admin.id, username: admin.username });
}));

// Everything below this line requires a valid JWT cookie.
router.use(adminRequired);

router.post('/logout', (_req, res) => {
  clearAdminCookie(res);
  res.json({ message: t('notify.loggedOut') });
});

router.get('/me', (req, res) => res.json(req.admin));

router.post('/change-password', safe(async (req, res) => {
  const result = validatePasswordChange(req.body || {});
  if (rejectIfInvalid(res, result)) return;

  const admin = get('SELECT password_hash FROM admins WHERE id = ?', req.admin.id);
  const valid = await bcrypt.compare(result.value.currentPassword, admin.password_hash);
  if (!valid) {
    res.status(400).json({ error: t('admin.login.error') });
    return;
  }

  const hash = await bcrypt.hash(result.value.newPassword, 12);
  run('UPDATE admins SET password_hash = ?, failed_attempts = 0, locked_until = NULL WHERE id = ?', hash, req.admin.id);
  res.json({ message: t('notify.passwordChanged') });
}));

// ---------------------------------------------------------------------------
// Dashboard
// ---------------------------------------------------------------------------
router.get('/dashboard', (_req, res) => {
  res.json({
    todayReservations: get("SELECT COUNT(*) AS total FROM reservations WHERE date = date('now')").total,
    newMessages: get('SELECT COUNT(*) AS total FROM messages WHERE is_read = 0').total,
    menuItems: get('SELECT COUNT(*) AS total FROM menu_items').total,
    pendingReservations: get("SELECT COUNT(*) AS total FROM reservations WHERE status = 'pending'").total,
    galleryPhotos: get('SELECT COUNT(*) AS total FROM gallery').total,
    reviews: get('SELECT COUNT(*) AS total FROM reviews WHERE hidden = 0').total,
    recentReservations: all('SELECT * FROM reservations ORDER BY created_at DESC, id DESC LIMIT 5'),
    recentMessages: all('SELECT * FROM messages ORDER BY created_at DESC, id DESC LIMIT 5'),
  });
});

// ---------------------------------------------------------------------------
// Menu items
// ---------------------------------------------------------------------------
router.get('/menu/items', (_req, res) => {
  res.json(
    all(`SELECT m.*, c.name AS category_name FROM menu_items m
         JOIN categories c ON c.id = m.category_id
         ORDER BY c.sort_order, m.sort_order, m.name`).map(formatItem)
  );
});

router.post('/menu/items', safe((req, res) => {
  const result = validateMenuItem(req.body || {});
  if (rejectIfInvalid(res, result)) return;
  const v = result.value;
  try {
    const info = run(`
      INSERT INTO menu_items
        (category_id, name, slug, description, price, image, tags, popular, available, hidden, sort_order)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      v.categoryId, v.name, v.slug, v.description, v.price, v.image,
      JSON.stringify(v.tags), v.popular, v.available, v.hidden, v.sortOrder
    );
    res.status(201).json({ id: Number(info.lastInsertRowid), message: t('notify.saved') });
  } catch (error) {
    respondWithDbError(res, error);
  }
}));

router.put('/menu/items/:id', safe((req, res) => {
  const id = Number(req.params.id);
  if (!get('SELECT id FROM menu_items WHERE id = ?', id)) {
    res.status(404).json({ error: t('validation.notFound') });
    return;
  }
  const result = validateMenuItem(req.body || {});
  if (rejectIfInvalid(res, result)) return;
  const v = result.value;
  try {
    run(`
      UPDATE menu_items SET category_id = ?, name = ?, slug = ?, description = ?, price = ?,
        image = ?, tags = ?, popular = ?, available = ?, hidden = ?, sort_order = ?,
        updated_at = datetime('now')
      WHERE id = ?`,
      v.categoryId, v.name, v.slug, v.description, v.price, v.image,
      JSON.stringify(v.tags), v.popular, v.available, v.hidden, v.sortOrder, id
    );
    res.json({ message: t('notify.saved') });
  } catch (error) {
    respondWithDbError(res, error);
  }
}));

router.delete('/menu/items/:id', safe((req, res) => {
  const info = run('DELETE FROM menu_items WHERE id = ?', Number(req.params.id));
  if (!info.changes) {
    res.status(404).json({ error: t('validation.notFound') });
    return;
  }
  res.json({ message: t('notify.deleted') });
}));

// ---------------------------------------------------------------------------
// Categories
// ---------------------------------------------------------------------------
router.get('/menu/categories', (_req, res) => {
  res.json(all(`
    SELECT c.*, (SELECT COUNT(*) FROM menu_items m WHERE m.category_id = c.id) AS item_count
    FROM categories c ORDER BY c.sort_order, c.name`));
});

router.post('/menu/categories', safe((req, res) => {
  const result = validateCategory(req.body || {});
  if (rejectIfInvalid(res, result)) return;
  const v = result.value;
  try {
    const info = run(
      'INSERT INTO categories (name, slug, description, sort_order) VALUES (?, ?, ?, ?)',
      v.name, v.slug, v.description, v.sortOrder
    );
    res.status(201).json({ id: Number(info.lastInsertRowid), message: t('notify.saved') });
  } catch (error) {
    respondWithDbError(res, error);
  }
}));

router.put('/menu/categories/:id', safe((req, res) => {
  const id = Number(req.params.id);
  if (!get('SELECT id FROM categories WHERE id = ?', id)) {
    res.status(404).json({ error: t('validation.notFound') });
    return;
  }
  const result = validateCategory(req.body || {});
  if (rejectIfInvalid(res, result)) return;
  const v = result.value;
  try {
    run('UPDATE categories SET name = ?, slug = ?, description = ?, sort_order = ? WHERE id = ?',
      v.name, v.slug, v.description, v.sortOrder, id);
    res.json({ message: t('notify.saved') });
  } catch (error) {
    respondWithDbError(res, error);
  }
}));

router.delete('/menu/categories/:id', safe((req, res) => {
  try {
    const info = run('DELETE FROM categories WHERE id = ?', Number(req.params.id));
    if (!info.changes) {
      res.status(404).json({ error: t('validation.notFound') });
      return;
    }
    res.json({ message: t('notify.deleted') });
  } catch (error) {
    respondWithDbError(res, error);
  }
}));

// ---------------------------------------------------------------------------
// Reservations
// ---------------------------------------------------------------------------
router.get('/reservations', (req, res) => {
  const conditions = [];
  const params = [];
  if (req.query.date) {
    conditions.push('date = ?');
    params.push(clean(req.query.date, 10));
  }
  if (req.query.status && ['pending', 'confirmed', 'cancelled'].includes(req.query.status)) {
    conditions.push('status = ?');
    params.push(req.query.status);
  }
  const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';
  res.json(all(`SELECT * FROM reservations ${where} ORDER BY date DESC, time DESC, id DESC`, ...params));
});

router.patch('/reservations/:id', safe((req, res) => {
  const status = clean(req.body?.status, 20);
  if (!['pending', 'confirmed', 'cancelled'].includes(status)) {
    res.status(400).json({ error: t('validation.generic') });
    return;
  }
  const info = run('UPDATE reservations SET status = ? WHERE id = ?', status, Number(req.params.id));
  if (!info.changes) {
    res.status(404).json({ error: t('validation.notFound') });
    return;
  }
  res.json({ message: t('notify.statusUpdated') });
}));

router.delete('/reservations/:id', safe((req, res) => {
  const info = run('DELETE FROM reservations WHERE id = ?', Number(req.params.id));
  if (!info.changes) {
    res.status(404).json({ error: t('validation.notFound') });
    return;
  }
  res.json({ message: t('notify.deleted') });
}));

// ---------------------------------------------------------------------------
// Contact messages
// ---------------------------------------------------------------------------
router.get('/messages', (req, res) => {
  const where = req.query.unread === '1' || req.query.unread === 'true' ? 'WHERE is_read = 0' : '';
  res.json(all(`SELECT * FROM messages ${where} ORDER BY created_at DESC, id DESC`));
});

router.patch('/messages/:id', safe((req, res) => {
  const isRead = asBool(req.body?.is_read) ? 1 : 0;
  const info = run('UPDATE messages SET is_read = ? WHERE id = ?', isRead, Number(req.params.id));
  if (!info.changes) {
    res.status(404).json({ error: t('validation.notFound') });
    return;
  }
  res.json({ message: t('notify.readUpdated') });
}));

router.delete('/messages/:id', safe((req, res) => {
  const info = run('DELETE FROM messages WHERE id = ?', Number(req.params.id));
  if (!info.changes) {
    res.status(404).json({ error: t('validation.notFound') });
    return;
  }
  res.json({ message: t('notify.deleted') });
}));

// ---------------------------------------------------------------------------
// Generic image upload (used by menu forms and hero settings)
// ---------------------------------------------------------------------------
router.post('/upload', upload.single('image'), safe((req, res) => {
  if (!req.file) {
    res.status(400).json({ error: t('validation.required', { field: t('admin.gallery.fields.image') }) });
    return;
  }
  res.status(201).json({ image: publicUrl(req.file), message: t('notify.uploaded') });
}));

// ---------------------------------------------------------------------------
// Gallery
// ---------------------------------------------------------------------------
router.get('/gallery', (_req, res) => {
  res.json(all('SELECT * FROM gallery ORDER BY sort_order, id'));
});

router.post('/gallery', safe((req, res) => {
  const title = clean(req.body?.title, 120);
  const image = clean(req.body?.image, 500);
  if (!image) {
    res.status(400).json({ error: t('validation.required', { field: t('admin.gallery.fields.image') }) });
    return;
  }
  const info = run('INSERT INTO gallery (title, image) VALUES (?, ?)', title || t('gallery.title'), image);
  res.status(201).json({ id: Number(info.lastInsertRowid), message: t('notify.saved') });
}));

router.post('/gallery/upload', upload.single('image'), safe((req, res) => {
  if (!req.file) {
    res.status(400).json({ error: t('validation.required', { field: t('admin.gallery.fields.image') }) });
    return;
  }
  const title = clean(req.body?.title, 120) || t('gallery.title');
  const image = publicUrl(req.file);
  const info = run('INSERT INTO gallery (title, image) VALUES (?, ?)', title, image);
  res.status(201).json({ id: Number(info.lastInsertRowid), image, message: t('notify.uploaded') });
}));

router.delete('/gallery/:id', safe((req, res) => {
  const info = run('DELETE FROM gallery WHERE id = ?', Number(req.params.id));
  if (!info.changes) {
    res.status(404).json({ error: t('validation.notFound') });
    return;
  }
  res.json({ message: t('notify.deleted') });
}));

// ---------------------------------------------------------------------------
// Reviews
// ---------------------------------------------------------------------------
router.get('/reviews', (_req, res) => {
  res.json(all('SELECT * FROM reviews ORDER BY created_at DESC, id DESC'));
});

router.post('/reviews', safe((req, res) => {
  const result = validateReview(req.body || {});
  if (rejectIfInvalid(res, result)) return;
  const v = result.value;
  const info = run(
    'INSERT INTO reviews (name, role, rating, text, avatar, hidden) VALUES (?, ?, ?, ?, ?, ?)',
    v.name, v.role, v.rating, v.text, v.avatar, v.hidden
  );
  res.status(201).json({ id: Number(info.lastInsertRowid), message: t('notify.saved') });
}));

router.put('/reviews/:id', safe((req, res) => {
  const id = Number(req.params.id);
  if (!get('SELECT id FROM reviews WHERE id = ?', id)) {
    res.status(404).json({ error: t('validation.notFound') });
    return;
  }
  const result = validateReview(req.body || {});
  if (rejectIfInvalid(res, result)) return;
  const v = result.value;
  run('UPDATE reviews SET name = ?, role = ?, rating = ?, text = ?, avatar = ?, hidden = ? WHERE id = ?',
    v.name, v.role, v.rating, v.text, v.avatar, v.hidden, id);
  res.json({ message: t('notify.saved') });
}));

router.delete('/reviews/:id', safe((req, res) => {
  const info = run('DELETE FROM reviews WHERE id = ?', Number(req.params.id));
  if (!info.changes) {
    res.status(404).json({ error: t('validation.notFound') });
    return;
  }
  res.json({ message: t('notify.deleted') });
}));

// ---------------------------------------------------------------------------
// Site settings (the public site reads the same table)
// ---------------------------------------------------------------------------
router.get('/settings', (_req, res) => res.json(getSettings()));

router.put('/settings', safe((req, res) => {
  const result = validateSettings(req.body || {});
  if (rejectIfInvalid(res, result)) return;
  const settings = saveSettings(result.value);
  res.json({ ...settings, message: t('notify.saved') });
}));

module.exports = router;
