// @ts-check
import sitemap from '@astrojs/sitemap';
import { defineConfig, envField } from 'astro/config';

/**
 * 100% static site, no server endpoints. Security headers live in vercel.json;
 * `npm run preview` (scripts/preview.mjs) serves the build with the same headers.
 * `npm run dev` sends none: Vite needs inline scripts.
 */

// https://astro.build/config
export default defineConfig({
  // Production domain: canonical, og:url, og:image, sitemap and robots.txt are built from it.
  site: 'https://aldojimenezw.ajpchile.com',
  output: 'static',
  integrations: [
    sitemap({
      // Drafts have no page, so they're never listed. Keep the 404 out.
      filter: (page) => !/\/404\/?$/.test(new URL(page).pathname),
    }),
  ],
  i18n: {
    locales: ['es-CL'],
    defaultLocale: 'es-CL',
  },
  env: {
    schema: {
      // Set to "1" by Vercel during its builds; turns on Web Analytics. Read at build time.
      VERCEL: envField.string({ context: 'server', access: 'public', optional: true }),
    },
  },
  build: {
    // Strict CSP (no 'unsafe-inline'): always emit CSS as files, never inline <style>.
    inlineStylesheets: 'never',
  },
  vite: {
    build: {
      // Same for scripts: never inline them into the HTML.
      assetsInlineLimit: 0,
    },
  },
});
