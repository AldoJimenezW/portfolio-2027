// @ts-check
import sitemap from '@astrojs/sitemap';
import vercel from '@astrojs/vercel';
import { defineConfig, envField } from 'astro/config';

/**
 * Static site + one serverless endpoint (/api/contacto, `prerender = false`).
 * Security headers live in vercel.json; `npm run preview` (scripts/preview.mjs) serves
 * the build with the same headers. `npm run dev` sends none: Vite needs inline scripts.
 */

// https://astro.build/config
export default defineConfig({
  // TODO: replace with the real domain once it's set up on Vercel.
  site: 'https://example.com',
  output: 'static',
  adapter: vercel(),
  integrations: [
    sitemap({
      // Drafts have no page, so they're never listed. Keep the API and 404 out.
      filter: (page) => !/\/(api\/|404\/?$)/.test(new URL(page).pathname),
    }),
  ],
  i18n: {
    locales: ['es-CL'],
    defaultLocale: 'es-CL',
  },
  env: {
    // Read at runtime on the server; never bundled into client code.
    // All optional so the site builds without them; the endpoint fails closed in production.
    schema: {
      RESEND_API_KEY: envField.string({ context: 'server', access: 'secret', optional: true }),
      TURNSTILE_SECRET_KEY: envField.string({
        context: 'server',
        access: 'secret',
        optional: true,
      }),
      CONTACT_TO: envField.string({ context: 'server', access: 'secret', optional: true }),
      CONTACT_FROM: envField.string({ context: 'server', access: 'secret', optional: true }),
      // Set to "1" by Vercel during its builds; turns on Web Analytics.
      VERCEL: envField.string({ context: 'server', access: 'public', optional: true }),
      PUBLIC_TURNSTILE_SITE_KEY: envField.string({
        context: 'client',
        access: 'public',
        optional: true,
      }),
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
