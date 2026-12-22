import { describe, expect, it } from 'vitest';
import { htmlFiles } from './dist';

/** Static checks of the alt-text policy in CLAUDE.md and of form labels. */
describe.skipIf(htmlFiles.length === 0)('accessibility (built HTML)', () => {
  it.each(htmlFiles)('$file: every <img> has an alt attribute, without "imagen de"', ({ html }) => {
    for (const [img] of html.matchAll(/<img\b[^>]*>/g)) {
      // A bare `alt` (how Astro writes alt="") is an empty alt: a decorative image.
      const alt = img.match(/\balt(?:="([^"]*)")?(?=[\s>/])/);
      expect(alt, img).not.toBeNull();
      expect(alt?.[1] ?? '').not.toMatch(/^(imagen|foto) de/i);
      expect((alt?.[1] ?? '').length, img).toBeLessThanOrEqual(150);
    }
  });

  it.each(htmlFiles)('$file: every <svg> is aria-hidden or has a <title>', ({ html }) => {
    for (const [svg] of html.matchAll(/<svg\b[^>]*>(?:(?!<\/svg>)[\s\S])*<\/svg>/g)) {
      const open = svg.slice(0, svg.indexOf('>') + 1);
      expect(open.includes('aria-hidden="true"') || /<title\b/.test(svg), open).toBe(true);
    }
  });

  it.each(htmlFiles)('$file: every visible input has a <label for>', ({ html }) => {
    for (const [field] of html.matchAll(/<(?:input|textarea|select)\b[^>]*>/g)) {
      if (/type="hidden"/.test(field)) continue;
      const id = field.match(/\bid="([^"]+)"/)?.[1];
      expect(id, field).toBeTruthy();
      expect(html).toContain(`for="${id}"`);
    }
  });

  it.each(htmlFiles)('$file: html has lang and a skip link to main', ({ html }) => {
    expect(html).toMatch(/<html lang="es-CL"/);
    expect(html).toMatch(
      /<a href="#contenido"[^>]*class="skip-link"|class="skip-link"[^>]*href="#contenido"/,
    );
    expect(html).toMatch(/<main id="contenido"/);
  });
});
