/** Shared Uzbek translation helper for server-side validation messages. */
const path = require('node:path');
const strings = require(path.resolve(__dirname, '../../i18n/uz.json'));

/** Resolve a dotted key and interpolate {placeholders}. */
function t(key, vars = {}) {
  const value = key.split('.').reduce((node, part) => (node ? node[part] : undefined), strings);
  if (typeof value !== 'string') return key;
  return value.replace(/\{(\w+)\}/g, (match, name) =>
    Object.prototype.hasOwnProperty.call(vars, name) ? String(vars[name]) : match
  );
}

module.exports = { t, strings };
