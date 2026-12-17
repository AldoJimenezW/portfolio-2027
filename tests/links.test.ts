import { describe, expect, it } from 'vitest';
import { htmlFiles } from './dist';

/** Every file in the build, as served paths ("/casos/x/index.html", "/favicon.svg"). */
const builtFiles = new Set(
  Object.keys(import.meta.glob('../dist/client/**/*', { query: '?url', eager: false })).map(
    (path) => path.replace(/^\.\.\/dist\/client/, ''),
  ),
);

/** On-demand routes that exist only on the server. */
const SERVER_ROUTES = new Set(['/api/contacto']);

const pageFor = (file: string) => `/${file}`.replace(/index\.html$/, '');
const idsIn = (html: string) => new Set([...html.matchAll(/\bid="([^"]+)"/g)].map((m) => m[1]));

function resolves(pathname: string): boolean {
  const clean = decodeURIComponent(pathname);
  return (
    SERVER_ROUTES.has(clean) ||
    builtFiles.has(clean) ||
    builtFiles.has(`${clean.replace(/\/$/, '')}/index.html`) ||
    builtFiles.has(`${clean}.html`)
  );
}

describe.skipIf(htmlFiles.length === 0)('internal links (built HTML)', () => {
  const pages = new Map(htmlFiles.map(({ file, html }) => [pageFor(file), html]));

  it.each(htmlFiles)(
    '$file links only to pages, files and anchors that exist',
    ({ file, html }) => {
      const base = new URL(pageFor(file), 'https://site.local');
      const refs = html.matchAll(
        /<(?:a|link|form|img|source|script)\b[^>]*\b(?:href|src|action)="([^"]+)"/g,
      );
      for (const [, ref] of refs) {
        if (!ref || /^(mailto:|tel:|data:|https?:\/\/(?!site\.local))/.test(ref)) continue;
        const url = new URL(ref, base);
        if (url.origin !== base.origin) continue;
        expect(resolves(url.pathname), `${file} → ${ref}`).toBe(true);
        if (url.hash.length > 1) {
          const target = pages.get(url.pathname) ?? '';
          expect(idsIn(target).has(decodeURIComponent(url.hash.slice(1))), `${file} → ${ref}`).toBe(
            true,
          );
        }
      }
    },
  );

  it('checks srcset candidates too', () => {
    for (const { file, html } of htmlFiles) {
      for (const [, srcset] of html.matchAll(/\bsrcset="([^"]+)"/g)) {
        for (const candidate of (srcset ?? '').split(',')) {
          const url = candidate.trim().split(/\s+/)[0] ?? '';
          expect(resolves(url), `${file} → ${url}`).toBe(true);
        }
      }
    }
  });
});
