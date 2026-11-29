/**
 * Input validation + sanitisation for every public and admin write route.
 * Messages come from the shared Uzbek translation file.
 */
const { t } = require('./i18n');
const { get } = require('./db');

/** Strip HTML/script fragments, normalise whitespace and cut to a max length. */
function clean(value, max = 500) {
  return String(value ?? '')
    .replace(/<[^>]*>/g, '')
    .replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, '')
    .replace(/[ \t]+/g, ' ')
    .trim()
    .slice(0, max);
}

const isEmail = (value) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value);
const isDate = (value) => {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const [year, month, day] = value.split('-').map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));
  return date.getUTCFullYear() === year
    && date.getUTCMonth() === month - 1
    && date.getUTCDate() === day;
};
const isTime = (value) => /^([01]\d|2[0-3]):[0-5]\d$/.test(value);
const isPhone = (value) => {
  const digits = value.replace(/\D/g, '');
  return digits.length >= 9 && digits.length <= 15;
};
const isUrl = (value) => {
  if (!value) return true;
  try {
    const parsed = new URL(value);
    return ['http:', 'https:'].includes(parsed.protocol);
  } catch {
    return false;
  }
};

const asBool = (value) => value === true || value === 1 || value === '1' || value === 'true' || value === 'on';
const asInt = (value, fallback = 0) => {
  const parsed = Number.parseInt(value, 10);
  return Number.isFinite(parsed) ? parsed : fallback;
};

function parseTags(input) {
  let raw = input;
  if (typeof raw === 'string') {
    try {
      raw = JSON.parse(raw);
    } catch {
      raw = raw.split(',');
    }
  }
  if (!Array.isArray(raw)) return [];
  const allowed = new Set(['vegan', 'new', 'popular']);
  return [...new Set(raw.map((tag) => clean(tag, 20).toLowerCase()).filter((tag) => allowed.has(tag)))].slice(0, 3);
}

const slugify = (value) =>
  clean(value, 120)
    .toLowerCase()
    .replace(/['’]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');

function validateReservation(body) {
  const errors = [];
  const value = {
    name: clean(body.name, 100),
    phone: clean(body.phone, 30),
    email: clean(body.email, 120),
    date: clean(body.date, 10),
    time: clean(body.time, 5),
    guests: asInt(body.guests, 0),
    notes: clean(body.notes, 500),
  };

  if (value.name.length < 2) errors.push(t('validation.nameShort'));
  if (!value.phone) errors.push(t('validation.required', { field: t('contact.fields.phone') }));
  else if (!isPhone(value.phone)) errors.push(t('validation.phoneInvalid'));
  if (value.email && !isEmail(value.email)) errors.push(t('validation.emailInvalid'));
  if (!value.date) errors.push(t('validation.required', { field: t('reservation.fields.date') }));
  else if (!isDate(value.date)) errors.push(t('validation.dateInvalid'));
  else if (value.date < new Date().toISOString().slice(0, 10)) errors.push(t('validation.datePast'));
  if (!isTime(value.time)) errors.push(t('validation.timeInvalid'));
  if (value.guests < 1 || value.guests > 20) errors.push(t('validation.guestsInvalid'));

  return { value, errors };
}

function validateContact(body) {
  const errors = [];
  const value = {
    name: clean(body.name, 100),
    email: clean(body.email, 120),
    phone: clean(body.phone, 30),
    subject: clean(body.subject, 150),
    message: clean(body.message, 2000),
  };

  if (value.name.length < 2) errors.push(t('validation.nameShort'));
  if (!isEmail(value.email)) errors.push(t('validation.emailInvalid'));
  if (value.phone && !isPhone(value.phone)) errors.push(t('validation.phoneInvalid'));
  if (value.subject.length < 3) errors.push(t('validation.subjectShort'));
  if (value.message.length < 10) errors.push(t('validation.messageShort'));
  return { value, errors };
}

function validateLogin(body) {
  const errors = [];
  const value = { username: clean(body.username, 80), password: String(body.password ?? '') };
  if (!value.username) errors.push(t('validation.required', { field: t('admin.login.username') }));
  if (!value.password) errors.push(t('validation.required', { field: t('admin.login.password') }));
  return { value, errors };
}

function validatePasswordChange(body) {
  const errors = [];
  const value = {
    currentPassword: String(body.currentPassword ?? ''),
    newPassword: String(body.newPassword ?? ''),
    confirmPassword: String(body.confirmPassword ?? ''),
  };
  if (!value.currentPassword) errors.push(t('validation.required', { field: t('admin.password.current') }));
  if (value.newPassword.length < 8) errors.push(t('validation.passwordShort'));
  if (!/[a-z]/i.test(value.newPassword) || !/\d/.test(value.newPassword)) errors.push(t('validation.passwordWeak'));
  if (value.newPassword !== value.confirmPassword) errors.push(t('validation.passwordMismatch'));
  return { value, errors };
}

function validateMenuItem(body) {
  const errors = [];
  const categoryId = asInt(body.categoryId, 0);
  const name = clean(body.name, 120);
  const value = {
    categoryId,
    name,
    slug: clean(body.slug, 120) || slugify(name),
    description: clean(body.description, 1000),
    price: Number(body.price),
    image: clean(body.image, 500),
    tags: parseTags(body.tags),
    popular: asBool(body.popular) ? 1 : 0,
    available: body.available === undefined ? 1 : asBool(body.available) ? 1 : 0,
    hidden: asBool(body.hidden) ? 1 : 0,
    sortOrder: asInt(body.sortOrder, 0),
  };

  if (value.name.length < 2) errors.push(t('validation.titleShort'));
  if (!categoryId || !get('SELECT id FROM categories WHERE id = ?', categoryId)) {
    errors.push(t('validation.required', { field: t('admin.menu.fields.category') }));
  }
  if (!Number.isFinite(value.price) || value.price < 0) errors.push(t('validation.priceInvalid'));
  if (!value.slug) errors.push(t('validation.titleShort'));
  return { value, errors };
}

function validateCategory(body) {
  const errors = [];
  const name = clean(body.name, 100);
  const value = {
    name,
    slug: clean(body.slug, 100) || slugify(name),
    description: clean(body.description, 500),
    sortOrder: asInt(body.sortOrder, 0),
  };
  if (name.length < 2) errors.push(t('validation.titleShort'));
  if (!value.slug) errors.push(t('validation.titleShort'));
  return { value, errors };
}

function validateReview(body) {
  const errors = [];
  const value = {
    name: clean(body.name, 100),
    role: clean(body.role, 120),
    rating: asInt(body.rating, 0),
    text: clean(body.text, 1500),
    avatar: clean(body.avatar, 500),
    hidden: asBool(body.hidden) ? 1 : 0,
  };
  if (value.name.length < 2) errors.push(t('validation.nameShort'));
  if (value.rating < 1 || value.rating > 5) errors.push(t('validation.ratingInvalid'));
  if (value.text.length < 10) errors.push(t('validation.messageShort'));
  if (!isUrl(value.avatar)) errors.push(t('validation.urlInvalid'));
  return { value, errors };
}

const textSettingKeys = [
  'cafe_name', 'logo_text', 'tagline', 'hero_headline', 'hero_subheadline', 'hero_image',
  'about_teaser', 'about_title', 'about_story_1', 'about_story_2', 'about_story_3',
  'phone', 'email', 'address', 'address_line2', 'map_query', 'footer_blurb',
];

function validateSettings(body) {
  const errors = [];
  const value = {};
  textSettingKeys.forEach((key) => {
    value[key] = clean(body[key], key === 'hero_image' ? 500 : 3000);
  });
  if (!value.cafe_name) errors.push(t('validation.required', { field: t('admin.settings.fields.cafeName') }));
  if (value.email && !isEmail(value.email)) errors.push(t('validation.emailInvalid'));
  if (!isUrl(value.hero_image)) errors.push(t('validation.urlInvalid'));

  const rawHours = Array.isArray(body.hours) ? body.hours : [];
  value.hours = Array.from({ length: 7 }, (_, index) => {
    const row = rawHours[index] || {};
    return {
      day: clean(row.day, 30) || t('common.today'),
      open: clean(row.open, 5),
      close: clean(row.close, 5),
      closed: asBool(row.closed),
    };
  }).filter((row) => row.day);
  value.hours.forEach((row) => {
    if (!row.closed && (!isTime(row.open) || !isTime(row.close))) {
      errors.push(t('validation.timeInvalid'));
    }
  });

  const rawSocials = body.socials && typeof body.socials === 'object' ? body.socials : {};
  value.socials = {
    instagram: clean(rawSocials.instagram, 300),
    facebook: clean(rawSocials.facebook, 300),
    telegram: clean(rawSocials.telegram, 300),
  };
  Object.values(value.socials).forEach((url) => {
    if (!isUrl(url)) errors.push(t('validation.urlInvalid'));
  });
  return { value, errors };
}

/** Send a 400 response when validation fails; otherwise return true. */
function rejectIfInvalid(res, result) {
  if (!result.errors.length) return false;
  res.status(400).json({ error: result.errors[0], errors: result.errors });
  return true;
}

module.exports = {
  clean,
  asBool,
  asInt,
  parseTags,
  slugify,
  validateReservation,
  validateContact,
  validateLogin,
  validatePasswordChange,
  validateMenuItem,
  validateCategory,
  validateReview,
  validateSettings,
  rejectIfInvalid,
};
