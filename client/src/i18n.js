/** Single translation source for the whole frontend (add more JSON files later). */
import dictionary from '../../i18n/uz.json';

/** Resolve a dotted translation key and interpolate {placeholders}. */
export function t(key, vars = {}) {
  const value = key.split('.').reduce((node, part) => (node ? node[part] : undefined), dictionary);
  if (typeof value !== 'string') return key;
  return value.replace(/\{(\w+)\}/g, (match, name) =>
    Object.prototype.hasOwnProperty.call(vars, name) ? String(vars[name]) : match
  );
}

export const translate = t;

/** Prices are always shown as "25 000 so'm" (regular thousands separator). */
export function formatPrice(value) {
  const number = Math.round(Number(value) || 0);
  return `${String(number).replace(/\B(?=(\d{3})+(?!\d))/g, ' ')} ${t('common.currency')}`;
}

/** ISO date strings are rendered as DD.MM.YYYY. */
export function formatDate(value) {
  if (!value) return '—';
  // Date-only values (e.g. "2026-05-14") must not shift a day in other time zones.
  const isDateOnly = /^\d{4}-\d{2}-\d{2}$/.test(String(value));
  const date = isDateOnly ? new Date(`${value}T12:00:00`) : new Date(value);
  if (Number.isNaN(date.getTime())) return String(value);
  const pad = (n) => String(n).padStart(2, '0');
  return `${pad(date.getDate())}.${pad(date.getMonth() + 1)}.${date.getFullYear()}`;
}

/** Date + 24-hour time, e.g. 14.05.2026, 18:30. */
export function formatDateTime(date, time = '') {
  const base = formatDate(date);
  return time ? `${base}, ${time}` : base;
}

export const toInputDate = (date = new Date()) => {
  const pad = (n) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
};

export default dictionary;
