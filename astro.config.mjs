// @ts-check
import { defineConfig } from 'astro/config';
import vercelConfig from './vercel.json' with { type: 'json' };

/**
 * Security headers live in vercel.json (used in production).
 * `npm run preview` sends the same ones so the CSP can be checked locally.
 * `npm run dev` sends none: Vite's dev server needs inline scripts.
 */
const securityHeaders = Object.fromEntries(
  vercelConfig.headers
    .filter((rule) => rule.source === '/(.*)')
    .flatMap((rule) => rule.headers.map(({ key, value }) => [key, value])),
);

// https://astro.build/config
export default defineConfig({
  // TODO: replace with the real domain once it's set up on Vercel.
  site: 'https://example.com',
  output: 'static',
  i18n: {
    locales: ['es-CL'],
    defaultLocale: 'es-CL',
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
  server: ({ command }) => ({
    headers: command === 'preview' ? securityHeaders : {},
  }),
});
