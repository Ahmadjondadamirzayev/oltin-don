import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const currentDir = path.dirname(fileURLToPath(import.meta.url));
const workspaceRoot = path.resolve(currentDir, '..');
const uz = JSON.parse(fs.readFileSync(path.resolve(workspaceRoot, 'i18n/uz.json'), 'utf8'));

const routes = [
  ['/', '1.0'],
  ['/menyu', '0.9'],
  ['/biz-haqimizda', '0.7'],
  ['/galereya', '0.6'],
  ['/stol-band-qilish', '0.8'],
  ['/aloga', '0.7'],
];

/** Keep static HTML metadata in the shared Uzbek translation file too. */
function htmlI18n() {
  const values = {
    __UZ_LANG__: uz.meta.lang,
    __UZ_DEFAULT_TITLE__: uz.meta.defaultTitle,
    __UZ_DEFAULT_DESCRIPTION__: uz.meta.defaultDescription,
    __UZ_OG_TITLE__: uz.meta.defaultTitle,
    __UZ_OG_DESCRIPTION__: uz.meta.ogDescription,
    __UZ_OG_IMAGE__: uz.meta.ogImage,
    __UZ_OG_LOCALE__: uz.meta.ogLocale,
    __UZ_TWITTER_CARD__: uz.meta.twitterCard,
  };
  const escape = (value) => String(value).replace(/[&<>"]/g, (char) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;',
  })[char]);

  return {
    name: 'html-i18n',
    transformIndexHtml(html) {
      return Object.entries(values).reduce(
        (result, [placeholder, value]) => result.split(placeholder).join(escape(value)),
        html
      );
    },
  };
}

/** Generate public SEO files from the configured origin, never from localhost by default. */
function seoFiles(siteUrl) {
  const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${routes.map(([route, priority]) => `  <url><loc>${siteUrl}${route}</loc><priority>${priority}</priority></url>`).join('\n')}
</urlset>
`;
  const robots = `User-agent: *
Allow: /

Sitemap: ${siteUrl}/sitemap.xml
`;

  const serve = (body, type) => (_req, res) => {
    res.statusCode = 200;
    res.setHeader('Content-Type', `${type}; charset=utf-8`);
    res.end(body);
  };

  return {
    name: 'seo-files',
    configureServer(server) {
      server.middlewares.use('/sitemap.xml', serve(sitemap, 'application/xml'));
      server.middlewares.use('/robots.txt', serve(robots, 'text/plain'));
    },
    generateBundle() {
      this.emitFile({ type: 'asset', fileName: 'sitemap.xml', source: sitemap });
      this.emitFile({ type: 'asset', fileName: 'robots.txt', source: robots });
    },
  };
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, workspaceRoot, '');
  const apiTarget = env.API_TARGET || 'http://localhost:5000';
  const siteUrl = (env.VITE_SITE_URL || 'http://localhost:5173').replace(/\/+$/, '');

  return {
    plugins: [react(), htmlI18n(), seoFiles(siteUrl)],
    // The shared i18n file lives one level above the client workspace.
    server: {
      fs: { allow: [workspaceRoot] },
      proxy: {
        '/api': { target: apiTarget, changeOrigin: true },
        '/uploads': { target: apiTarget, changeOrigin: true },
      },
    },
    preview: {
      proxy: {
        '/api': { target: apiTarget, changeOrigin: true },
        '/uploads': { target: apiTarget, changeOrigin: true },
      },
    },
    build: { outDir: 'dist', sourcemap: false },
  };
});
