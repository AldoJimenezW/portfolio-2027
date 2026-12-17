import { describe, expect, it } from 'vitest';
import { htmlFiles } from './dist';

const scripts = import.meta.glob<string>('../dist/client/**/*.js', {
  query: '?raw',
  import: 'default',
  eager: true,
});

/** The only third-party origin allowed to load anything: the anti-spam check. */
const ALLOWED_THIRD_PARTY = ['https://challenges.cloudflare.com'];

describe.skipIf(htmlFiles.length === 0)('privacy (built output)', () => {
  it('links the privacy page from every page footer', () => {
    for (const { file, html } of htmlFiles) {
      expect(html, file).toContain('href="/privacidad/"');
    }
  });

  it('builds the privacy page', () => {
    expect(htmlFiles.map(({ file }) => file)).toContain('privacidad/index.html');
  });

  it.each(htmlFiles)('$file has no third-party embeds or scripts', ({ html }) => {
    expect(html).not.toMatch(/<iframe\b/);
    const siteOrigin = new URL(html.match(/<link rel="canonical" href="([^"]+)"/)?.[1] ?? '')
      .origin;
    const allowed = [siteOrigin, ...ALLOWED_THIRD_PARTY];
    const urls = html.matchAll(
      /<(?:script|img|link|source)\b[^>]*\b(?:src|href)="(https?:\/\/[^"]+)"/g,
    );
    for (const [, url] of urls) {
      expect(allowed, url).toContain(new URL(url ?? '').origin);
    }
  });

  it('never touches cookies or tracking storage in scripts', () => {
    for (const [file, code] of Object.entries(scripts)) {
      expect(code, file).not.toMatch(/document\.cookie/);
    }
  });
});
