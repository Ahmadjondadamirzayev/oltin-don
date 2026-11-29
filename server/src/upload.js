/** Local image upload handling for menu photos and gallery pictures. */
const fs = require('node:fs');
const crypto = require('node:crypto');
const multer = require('multer');
const config = require('./config');
const { t } = require('./i18n');

fs.mkdirSync(config.uploadDir, { recursive: true });

// Never derive the stored extension from the client filename: a spoofed name
// like "picture.html" would otherwise be served as active HTML from /uploads.
const extensionByMime = {
  'image/png': '.png',
  'image/jpeg': '.jpg',
  'image/webp': '.webp',
  'image/gif': '.gif',
};

const storage = multer.diskStorage({
  destination: (_req, _file, callback) => callback(null, config.uploadDir),
  filename: (_req, file, callback) => {
    const ext = extensionByMime[file.mimetype] || '.jpg';
    callback(null, `${Date.now()}-${crypto.randomBytes(8).toString('hex')}${ext}`);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (_req, file, callback) => {
    const allowed = ['image/png', 'image/jpeg', 'image/webp', 'image/gif'];
    if (!allowed.includes(file.mimetype)) {
      const error = new Error(t('validation.uploadType'));
      error.status = 400;
      return callback(error);
    }
    return callback(null, true);
  },
});

/** Stored URLs are served by Express from /uploads. */
const publicUrl = (file) => (file ? `/uploads/${file.filename}` : '');

module.exports = { upload, publicUrl };
