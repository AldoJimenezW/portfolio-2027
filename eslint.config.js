import js from '@eslint/js';
import astro from 'eslint-plugin-astro';
import { defineConfig, globalIgnores } from 'eslint/config';
import globals from 'globals';
import tseslint from 'typescript-eslint';

export default defineConfig([
  globalIgnores(['dist/', '.astro/', 'node_modules/', '.vercel/', 'design/', 'rediseno/']),
  js.configs.recommended,
  tseslint.configs.strict,
  astro.configs.recommended,
  {
    languageOptions: {
      globals: { ...globals.browser, ...globals.node },
    },
  },
  {
    // Security rules (PLAN.md 1.4): keep the strict CSP working.
    files: ['**/*.astro'],
    rules: {
      'astro/no-set-html-directive': 'error',
      // Astro bundles plain <script> blocks into files, so they're fine. Only scripts
      // Astro leaves in the HTML (is:inline without src, define:vars) break the CSP.
      'no-restricted-syntax': [
        'error',
        {
          selector:
            "JSXOpeningElement[name.name='script']:has(JSXAttribute[name.namespace.name='is'][name.name.name='inline']):not(:has(JSXAttribute[name.name='src'])):not(:has(JSXAttribute[name.name='type'][value.value='application/ld+json']))",
          message:
            'No inline scripts: the CSP blocks them. Use a processed <script> or <script is:inline src="...">.',
        },
        {
          selector:
            "JSXOpeningElement[name.name='script']:has(JSXAttribute[name.namespace.name='define'])",
          message: 'No define:vars on <script>: it makes the script inline, which the CSP blocks.',
        },
        {
          selector: "JSXAttribute[name.name='style']",
          message: 'No style="" attributes: the CSP blocks inline styles. Use a class instead.',
        },
      ],
    },
  },
]);
