/** Thin fetch wrapper with CSRF header handling and Uzbek error messages. */
import { t } from './i18n';

const API_ORIGIN = (import.meta.env.VITE_API_URL || 'https://oltin-don.onrender.com').replace(/\/$/, '');
const BASE = `${API_ORIGIN}/api`;
const CSRF_COOKIE = 'hb_csrf_token';

let memoryCsrfToken = '';

function cookieValue(name) {
  if (memoryCsrfToken) return memoryCsrfToken;
  const found = document.cookie
    .split(';')
    .map((part) => part.trim())
    .find((part) => part.startsWith(`${name}=`));
  return found ? decodeURIComponent(found.slice(name.length + 1)) : '';
}

function captureCsrf(response) {
  const headerToken = response?.headers?.get('X-CSRF-Token');
  if (headerToken) memoryCsrfToken = headerToken;
}

async function ensureCsrf() {
  let token = cookieValue(CSRF_COOKIE);
  if (!token) {
    // Any GET sets the double-submit cookie and returns X-CSRF-Token header.
    const res = await fetch(`${BASE}/site/settings`, { credentials: 'include' });
    captureCsrf(res);
    token = cookieValue(CSRF_COOKIE);
  }
  return token;
}

async function request(path, { method = 'GET', body, headers = {} } = {}) {
  const isForm = typeof FormData !== 'undefined' && body instanceof FormData;
  const finalHeaders = { ...headers };
  if (body !== undefined && !isForm) finalHeaders['Content-Type'] = 'application/json';

  if (!['GET', 'HEAD', 'OPTIONS'].includes(method.toUpperCase())) {
    finalHeaders['X-CSRF-Token'] = await ensureCsrf();
  }

  const response = await fetch(`${BASE}${path}`, {
    method,
    headers: finalHeaders,
    credentials: 'include',
    body: body === undefined ? undefined : isForm ? body : JSON.stringify(body),
  });

  captureCsrf(response);

  let data = null;
  try {
    data = await response.json();
  } catch {
    data = null;
  }

  if (!response.ok) {
    const message = data?.error || data?.errors?.[0] || t('states.errorText');
    const error = new Error(message);
    error.status = response.status;
    error.details = data?.errors;
    throw error;
  }
  return data;
}

export const api = {
  get: (path) => request(path),
  post: (path, body) => request(path, { method: 'POST', body }),
  put: (path, body) => request(path, { method: 'PUT', body }),
  patch: (path, body) => request(path, { method: 'PATCH', body }),
  delete: (path) => request(path, { method: 'DELETE' }),
  upload: (path, formData) => request(path, { method: 'POST', body: formData }),
};

export default api;
