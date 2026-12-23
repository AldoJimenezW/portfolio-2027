import { describe, expect, it } from 'vitest';
import { htmlFiles } from './dist';

const builtText = import.meta.glob<string>(['../dist/**/*.xml', '../dist/robots.txt'], {
  query: '?raw',
  import: 'default',
  eager: true,
});
const textFile = (name: string) =>
  Object.entries(builtText).find(([path]) => path.endsWith(`/${name}`))?.[1] ?? '';

const meta = (html: string, attr: 'name' | 'property', key: string) =>
  html.match(new RegExp(`<meta ${attr}="${key}" content="([^"]*)"`))?.[1];
const title = (html: string) => html.match(/<title>([^<]*)<\/title>/)?.[1];

describe.skipIf(htmlFiles.length === 0)('SEO (built HTML)', () => {
  it.each(htmlFiles)('$file has title, description, canonical and Open Graph', ({ html }) => {
    expect(title(html)?.trim()).toBeTruthy();
    expect(meta(html, 'name', 'description')?.trim()).toBeTruthy();
    expect(html).toMatch(/<link rel="canonical" href="https?:\/\/[^"]+"/);
    expect(meta(html, 'property', 'og:image')).toMatch(/^https?:\/\/.+\.(png|jpg)$/);
    expect(meta(html, 'property', 'og:image:alt')?.trim()).toBeTruthy();
  });

  it('gives every page a unique title and description', () => {
    const titles = htmlFiles.map(({ html }) => title(html));
    const descriptions = htmlFiles.map(({ html }) => meta(html, 'name', 'description'));
    expect(new Set(titles).size).toBe(titles.length);
    expect(new Set(descriptions).size).toBe(descriptions.length);
  });

  it('keeps the home title within 60 characters', () => {
    const home = htmlFiles.find(({ file }) => file === 'index.html');
    expect(title(home?.html ?? '')?.length).toBeLessThanOrEqual(60);
  });

  it.each(htmlFiles)('$file has exactly one h1 and no skipped heading levels', ({ html }) => {
    const levels = [...html.matchAll(/<h([1-6])[\s>]/g)].map((m) => Number(m[1]));
    expect(levels.filter((level) => level === 1)).toHaveLength(1);
    expect(levels[0]).toBe(1);
    levels.forEach((level, i) => {
      const previous = levels[i - 1];
      if (previous !== undefined)
        expect(level, `h${previous} → h${level}`).toBeLessThanOrEqual(previous + 1);
    });
  });

  it.each(htmlFiles)('$file has valid JSON-LD', ({ html }) => {
    for (const [, json] of html.matchAll(
      /<script type="application\/ld\+json">([^<]*)<\/script>/g,
    )) {
      const data = JSON.parse(json ?? '') as Record<string, unknown>;
      expect(data['@context']).toBe('https://schema.org');
    }
  });

  // No public prices. The before/after demo shows fictional "UF 48" / "UF 12" (UF first),
  // which these patterns leave alone.
  it.each(htmlFiles)('$file publishes no prices (copy, meta or JSON-LD)', ({ html }) => {
    expect(html).not.toMatch(/\d\s?UF\b|desde\s+(<[^>]+>\s*)*\d/i);
    expect(html).not.toMatch(/Valores brutos|boleta de honorarios/i);
    expect(html).not.toMatch(
      /"(price|minPrice|maxPrice|priceCurrency|priceRange|priceSpecification)"/,
    );
    expect(html).not.toContain('CLF');
  });

  it('marks only the 404 page as noindex', () => {
    const noindex = htmlFiles
      .filter(({ html }) => /<meta name="robots" content="noindex/.test(html))
      .map(({ file }) => file);
    expect(noindex).toEqual(['404.html']);
  });

  it('lists public pages in the sitemap, without the API or the 404', () => {
    const sitemap = textFile('sitemap-0.xml');
    expect(sitemap).toContain('/casos/');
    expect(sitemap).not.toMatch(/\/404/);
  });

  it('serves robots.txt that allows everything and points to the sitemap', () => {
    const robots = textFile('robots.txt');
    expect(robots).not.toContain('Disallow');
    expect(robots).toMatch(/Sitemap: https?:\/\/.+\/sitemap-index\.xml/);
  });
});
