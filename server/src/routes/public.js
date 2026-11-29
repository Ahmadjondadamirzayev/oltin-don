/** Public API: read-only catalogue data and two form submission endpoints. */
const express = require('express');
const { all, get, run, getSettings } = require('../db');
const { t } = require('../i18n');
const { validateReservation, validateContact, rejectIfInvalid, clean } = require('../validation');

const router = express.Router();

/** Parse the JSON `tags` column into an array for the frontend. */
const formatItem = (row) => ({
  ...row,
  tags: (() => {
    try {
      return JSON.parse(row.tags || '[]');
    } catch {
      return [];
    }
  })(),
  popular: Boolean(row.popular),
  available: Boolean(row.available),
});

router.get('/health', (_req, res) => {
  res.json({ status: 'ok', time: new Date().toISOString() });
});

router.get('/site/settings', (_req, res) => {
  res.json(getSettings());
});

router.get('/categories', (_req, res) => {
  const rows = all(`
    SELECT c.*, COUNT(m.id) AS item_count
    FROM categories c
    LEFT JOIN menu_items m ON m.category_id = c.id AND m.hidden = 0
    GROUP BY c.id
    ORDER BY c.sort_order, c.name
  `);
  res.json(rows);
});

router.get('/menu', (req, res) => {
  const conditions = ['m.hidden = 0'];
  const params = [];

  if (req.query.category) {
    conditions.push('c.slug = ?');
    params.push(clean(req.query.category, 80));
  }
  if (req.query.search) {
    conditions.push('(m.name LIKE ? OR m.description LIKE ?)');
    const term = `%${clean(req.query.search, 80)}%`;
    params.push(term, term);
  }
  if (req.query.popular === '1' || req.query.popular === 'true') {
    conditions.push('m.popular = 1');
  }

  let sql = `
    SELECT m.*, c.name AS category_name, c.slug AS category_slug
    FROM menu_items m
    JOIN categories c ON c.id = m.category_id
    WHERE ${conditions.join(' AND ')}
    ORDER BY m.popular DESC, m.sort_order ASC, m.name ASC
  `;
  const limit = Math.min(200, Math.max(1, Number.parseInt(req.query.limit, 10) || 200));
  sql += ' LIMIT ?';
  params.push(limit);

  res.json(all(sql, ...params).map(formatItem));
});

router.get('/reviews', (req, res) => {
  const limit = Math.min(50, Math.max(1, Number.parseInt(req.query.limit, 10) || 20));
  res.json(
    all('SELECT * FROM reviews WHERE hidden = 0 ORDER BY created_at DESC, id DESC LIMIT ?', limit)
  );
});

router.get('/gallery', (_req, res) => {
  res.json(all('SELECT * FROM gallery ORDER BY sort_order ASC, id ASC'));
});

router.post('/reservations', (req, res) => {
  const result = validateReservation(req.body || {});
  if (rejectIfInvalid(res, result)) return;

  const { value } = result;
  const info = run(
    `INSERT INTO reservations (name, phone, email, date, time, guests, notes)
     VALUES (?, ?, ?, ?, ?, ?, ?)`,
    value.name, value.phone, value.email, value.date, value.time, value.guests, value.notes
  );
  res.status(201).json({ id: Number(info.lastInsertRowid), message: t('notify.reservationCreated') });
});

router.post('/contact', (req, res) => {
  const result = validateContact(req.body || {});
  if (rejectIfInvalid(res, result)) return;

  const { value } = result;
  const info = run(
    `INSERT INTO messages (name, email, phone, subject, message) VALUES (?, ?, ?, ?, ?)`,
    value.name, value.email, value.phone, value.subject, value.message
  );
  res.status(201).json({ id: Number(info.lastInsertRowid), message: t('notify.messageCreated') });
});

module.exports = router;
