/** The private URL is never linked publicly; both the server and client read it from env. */
const rawPath = String(import.meta.env.VITE_ADMIN_PATH || '/secret-panel-x7k2').trim();
const withLeadingSlash = rawPath.startsWith('/') ? rawPath : `/${rawPath}`;

export const adminPath = withLeadingSlash.replace(/\/+$/, '') || '/secret-panel-x7k2';
