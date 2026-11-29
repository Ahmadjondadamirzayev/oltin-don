/**
 * SQLite database layer.
 * Uses Node's built-in `node:sqlite` module, so there is no native dependency
 * to compile and no external database service to configure.
 */
const path = require('node:path');
const fs = require('node:fs');
const bcrypt = require('bcryptjs');
const dotenv = require('dotenv');
const { DatabaseSync } = require('node:sqlite');
const demo = require('./seed-data');

// Load the root .env whether this file is required by the API or the seed script.
dotenv.config({ path: path.resolve(__dirname, '../../.env') });
dotenv.config();

const dbPath = path.resolve(
  __dirname,
  '..',
  process.env.DB_PATH || './data/cafe.db'
);
fs.mkdirSync(path.dirname(dbPath), { recursive: true });

const db = new DatabaseSync(dbPath);
db.exec('PRAGMA journal_mode = WAL;');
db.exec('PRAGMA foreign_keys = ON;');
db.exec('PRAGMA busy_timeout = 5000;');

function createSchema() {
  db.exec(`
    CREATE TABLE IF NOT EXISTS settings (
      key   TEXT PRIMARY KEY,
      value TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS categories (
      id          INTEGER PRIMARY KEY AUTOINCREMENT,
      name        TEXT NOT NULL,
      slug        TEXT NOT NULL UNIQUE,
      description TEXT NOT NULL DEFAULT '',
      sort_order  INTEGER NOT NULL DEFAULT 0,
      created_at  TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS menu_items (
      id          INTEGER PRIMARY KEY AUTOINCREMENT,
      category_id INTEGER NOT NULL REFERENCES categories(id) ON DELETE RESTRICT,
      name        TEXT NOT NULL,
      slug        TEXT NOT NULL UNIQUE,
      description TEXT NOT NULL DEFAULT '',
      price       REAL NOT NULL CHECK (price >= 0),
      image       TEXT NOT NULL DEFAULT '',
      tags        TEXT NOT NULL DEFAULT '[]',
      popular     INTEGER NOT NULL DEFAULT 0,
      available   INTEGER NOT NULL DEFAULT 1,
      hidden      INTEGER NOT NULL DEFAULT 0,
      sort_order  INTEGER NOT NULL DEFAULT 0,
      created_at  TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at  TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS reviews (
      id         INTEGER PRIMARY KEY AUTOINCREMENT,
      name       TEXT NOT NULL,
      role       TEXT NOT NULL DEFAULT '',
      rating     INTEGER NOT NULL CHECK (rating BETWEEN 1 AND 5),
      text       TEXT NOT NULL,
      avatar     TEXT NOT NULL DEFAULT '',
      hidden     INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS gallery (
      id         INTEGER PRIMARY KEY AUTOINCREMENT,
      title      TEXT NOT NULL DEFAULT '',
      image      TEXT NOT NULL,
      sort_order INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS reservations (
      id         INTEGER PRIMARY KEY AUTOINCREMENT,
      name       TEXT NOT NULL,
      phone      TEXT NOT NULL,
      email      TEXT NOT NULL DEFAULT '',
      date       TEXT NOT NULL,
      time       TEXT NOT NULL,
      guests     INTEGER NOT NULL,
      notes      TEXT NOT NULL DEFAULT '',
      status     TEXT NOT NULL DEFAULT 'pending'
                 CHECK (status IN ('pending', 'confirmed', 'cancelled')),
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS messages (
      id         INTEGER PRIMARY KEY AUTOINCREMENT,
      name       TEXT NOT NULL,
      email      TEXT NOT NULL,
      phone      TEXT NOT NULL DEFAULT '',
      subject    TEXT NOT NULL DEFAULT '',
      message    TEXT NOT NULL,
      is_read    INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS admins (
      id              INTEGER PRIMARY KEY AUTOINCREMENT,
      username        TEXT NOT NULL UNIQUE,
      password_hash   TEXT NOT NULL,
      failed_attempts INTEGER NOT NULL DEFAULT 0,
      locked_until    INTEGER,
      created_at      TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE INDEX IF NOT EXISTS idx_menu_category ON menu_items(category_id);
    CREATE INDEX IF NOT EXISTS idx_menu_popular ON menu_items(popular);
    CREATE INDEX IF NOT EXISTS idx_reservations_date ON reservations(date);
    CREATE INDEX IF NOT EXISTS idx_messages_read ON messages(is_read);
  `);
}

const all = (sql, ...params) => db.prepare(sql).all(...params);
const get = (sql, ...params) => db.prepare(sql).get(...params);
const run = (sql, ...params) => db.prepare(sql).run(...params);

const count = (table) => get(`SELECT COUNT(*) AS total FROM ${table}`).total;

/** Convert the key/value settings table into a single, typed object. */
function getSettings() {
  const rows = all('SELECT key, value FROM settings');
  const raw = {};
  rows.forEach((row) => {
    raw[row.key] = row.value;
  });

  const parse = (value, fallback) => {
    if (value === undefined || value === null) return fallback;
    try {
      return JSON.parse(value);
    } catch {
      return fallback;
    }
  };

  return {
    cafe_name: raw.cafe_name || 'Hearth & Bean',
    logo_text: raw.logo_text || 'HB',
    tagline: raw.tagline || '',
    hero_headline: raw.hero_headline || '',
    hero_subheadline: raw.hero_subheadline || '',
    hero_image: raw.hero_image || '',
    about_teaser: raw.about_teaser || '',
    about_title: raw.about_title || '',
    about_story_1: raw.about_story_1 || '',
    about_story_2: raw.about_story_2 || '',
    about_story_3: raw.about_story_3 || '',
    phone: raw.phone || '',
    email: raw.email || '',
    address: raw.address || '',
    address_line2: raw.address_line2 || '',
    map_query: raw.map_query || '',
    footer_blurb: raw.footer_blurb || '',
    hours: parse(raw.hours, []),
    socials: parse(raw.socials, {}),
  };
}

/** Persist a settings object. JSON fields are stringified for storage. */
function saveSettings(values) {
  const jsonKeys = new Set(['hours', 'socials']);
  const statement = db.prepare(`
    INSERT INTO settings (key, value) VALUES (?, ?)
    ON CONFLICT(key) DO UPDATE SET value = excluded.value
  `);
  db.exec('BEGIN');
  try {
    Object.entries(values).forEach(([key, value]) => {
      const stored = jsonKeys.has(key) ? JSON.stringify(value) : String(value ?? '');
      statement.run(key, stored);
    });
    db.exec('COMMIT');
  } catch (error) {
    db.exec('ROLLBACK');
    throw error;
  }
  return getSettings();
}

/** Seed or reset demo content. Admin credentials always come from the environment. */
function applySeed({ force = false } = {}) {
  const shouldSeed = force || count('settings') === 0;
  if (!shouldSeed) return false;

  db.exec('BEGIN');
  try {
    if (force) {
      // Delete order respects foreign keys (menu items reference categories).
      ['menu_items', 'categories', 'reviews', 'gallery', 'reservations', 'messages', 'settings'].forEach(
        (table) => db.exec(`DELETE FROM ${table}`)
      );
      // SQLite keeps AUTOINCREMENT counters; reset them for a clean demo.
      db.exec(`DELETE FROM sqlite_sequence WHERE name IN
        ('menu_items','categories','reviews','gallery','reservations','messages')`);
    }

    const insertSetting = db.prepare('INSERT INTO settings (key, value) VALUES (?, ?)');
    Object.entries(demo.settings).forEach(([key, value]) => insertSetting.run(key, value));

    const insertCategory = db.prepare(
      'INSERT INTO categories (name, slug, description, sort_order) VALUES (?, ?, ?, ?)'
    );
    const categoryIds = {};
    demo.categories.forEach((category) => {
      const result = insertCategory.run(
        category.name,
        category.slug,
        category.description,
        category.sort_order
      );
      categoryIds[category.slug] = Number(result.lastInsertRowid);
    });

    const insertItem = db.prepare(`
      INSERT INTO menu_items
        (category_id, name, slug, description, price, image, tags, popular, available, hidden, sort_order)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, 1, 0, ?)
    `);
    const slugify = (value) =>
      value.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
    demo.menuItems.forEach((item, index) => {
      insertItem.run(
        categoryIds[item.category],
        item.name.trim(),
        slugify(item.name),
        item.description,
        item.price,
        item.image,
        JSON.stringify(item.tags),
        item.popular,
        index + 1
      );
    });

    const insertReview = db.prepare(`
      INSERT INTO reviews (name, role, rating, text, avatar, hidden) VALUES (?, ?, ?, ?, ?, ?)
    `);
    demo.reviews.forEach((review) =>
      insertReview.run(review.name, review.role, review.rating, review.text, review.avatar, review.hidden)
    );

    const insertGallery = db.prepare(
      'INSERT INTO gallery (title, image, sort_order) VALUES (?, ?, ?)'
    );
    demo.gallery.forEach((photo, index) =>
      insertGallery.run(photo.title, photo.image, index + 1)
    );
    db.exec('COMMIT');
  } catch (error) {
    db.exec('ROLLBACK');
    throw error;
  }

  // The first admin is created from environment variables, never from demo data.
  const username = (process.env.ADMIN_USERNAME || 'owner').trim();
  const password = process.env.ADMIN_PASSWORD || 'change-this-password-123';
  const hash = bcrypt.hashSync(password, 12);
  const existing = get('SELECT id FROM admins WHERE username = ?', username);
  if (existing) {
    run('UPDATE admins SET password_hash = ?, failed_attempts = 0, locked_until = NULL WHERE id = ?', hash, existing.id);
  } else {
    run('INSERT INTO admins (username, password_hash) VALUES (?, ?)', username, hash);
  }
  return true;
}

createSchema();
applySeed({ force: false });

module.exports = {
  db,
  all,
  get,
  run,
  count,
  getSettings,
  saveSettings,
  applySeed,
  dbPath,
};
