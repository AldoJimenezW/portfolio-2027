import { describe, expect, it } from 'vitest';
import { THEME_STORAGE_KEY } from '../src/lib/theme';
import securityTxt from '../public/.well-known/security.txt?raw';
import themeInit from '../public/theme-init.js?raw';
import vercelJson from '../vercel.json?raw';

interface VercelConfig {
  headers: { source: string; headers: { key: string; value: string }[] }[];
}

describe('vercel.json security headers', () => {
  const config = JSON.parse(vercelJson) as VercelConfig;
  const all = config.headers.find((rule) => rule.source === '/(.*)');
  const headers = new Map(all?.headers.map(({ key, value }) => [key, value]));

  it('applies to every route', () => {
    expect(all).toBeDefined();
  });

  it.each([
    ['Strict-Transport-Security', 'max-age=63072000; includeSubDomains'],
    ['X-Content-Type-Options', 'nosniff'],
    ['Referrer-Policy', 'strict-origin-when-cross-origin'],
    ['Cross-Origin-Opener-Policy', 'same-origin'],
    ['Cross-Origin-Resource-Policy', 'same-origin'],
    ['X-Frame-Options', 'DENY'],
  ])('sets %s', (key, value) => {
    expect(headers.get(key)).toBe(value);
  });

  it('disables powerful features in Permissions-Policy', () => {
    const policy = headers.get('Permissions-Policy') ?? '';
    for (const feature of [
      'camera',
      'microphone',
      'geolocation',
      'payment',
      'usb',
      'interest-cohort',
    ]) {
      expect(policy).toContain(`${feature}=()`);
    }
  });

  it('has a strict CSP without unsafe-inline or unsafe-eval', () => {
    const csp = headers.get('Content-Security-Policy-Report-Only') ?? '';
    for (const directive of [
      "default-src 'self'",
      "base-uri 'self'",
      "form-action 'self'",
      "frame-ancestors 'none'",
      "object-src 'none'",
      'upgrade-insecure-requests',
    ]) {
      expect(csp).toContain(directive);
    }
    expect(csp).not.toMatch(/unsafe-(inline|eval)/);
  });
});

describe('security.txt', () => {
  const fields = new Map(
    securityTxt
      .split('\n')
      .filter(Boolean)
      .map((line): [string, string] => {
        const [key = '', ...rest] = line.split(': ');
        return [key, rest.join(': ')];
      }),
  );

  it('has the required fields', () => {
    expect(fields.get('Contact')).toBe('mailto:aldojimenezw@gmail.com');
    expect(fields.get('Preferred-Languages')).toBe('es, en');
  });

  it('has not expired and expires within a year (RFC 9116)', () => {
    const expires = new Date(fields.get('Expires') ?? '');
    const now = Date.now();
    expect(expires.getTime()).toBeGreaterThan(now);
    expect(expires.getTime() - now).toBeLessThanOrEqual(366 * 24 * 60 * 60 * 1000);
  });
});

describe('theme-init.js', () => {
  it('uses the same storage key as src/lib/theme.ts', () => {
    expect(themeInit).toContain(`'${THEME_STORAGE_KEY}'`);
  });
});

// Checks the built HTML (run `npm run build` first; skipped when dist/ is missing).
const builtPages = import.meta.glob<string>('../dist/**/*.html', {
  query: '?raw',
  import: 'default',
  eager: true,
});
const htmlFiles = Object.entries(builtPages).map(([file, html]) => ({
  file: file.replace('../dist/', ''),
  html,
}));

describe.skipIf(htmlFiles.length === 0)('built HTML follows the CSP rules', () => {
  it.each(htmlFiles)('$file has no inline scripts', ({ html }) => {
    const scripts = html.match(/<script\b[^>]*>/gi) ?? [];
    const inline = scripts.filter(
      (tag) => !/\bsrc=/i.test(tag) && !/type="application\/ld\+json"/i.test(tag),
    );
    expect(inline).toEqual([]);
  });

  it.each(htmlFiles)('$file has no inline styles', ({ html }) => {
    expect(html).not.toMatch(/<style\b/i);
    expect(html).not.toMatch(/\sstyle=/i);
  });

  it.each(htmlFiles)('$file external links use rel="noopener noreferrer"', ({ html }) => {
    const external = html.match(/<a\b[^>]*href="https?:\/\/[^"]*"[^>]*>/gi) ?? [];
    for (const tag of external) {
      expect(tag).toMatch(/rel="noopener noreferrer"/);
    }
  });
});
