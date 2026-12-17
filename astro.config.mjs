// @ts-check
import { defineConfig } from 'astro/config';

// https://astro.build/config
export default defineConfig({
  // TODO: replace with the real domain once it's set up on Vercel.
  site: 'https://example.com',
  output: 'static',
  i18n: {
    locales: ['es-CL'],
    defaultLocale: 'es-CL',
  },
});
