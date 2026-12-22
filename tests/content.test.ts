import { describe, expect, it } from 'vitest';
import { findForbiddenNames } from '../src/lib/content-rules';
import { htmlFiles } from './dist';

const caseFiles = import.meta.glob<string>('../src/content/casos/*.md', {
  query: '?raw',
  import: 'default',
  eager: true,
});
const publishedSlugs = Object.values(caseFiles)
  .filter((raw) => !/^draft:\s*true\s*$/m.test(raw))
  .map((raw) => raw.match(/^slug:\s*(\S+)\s*$/m)?.[1])
  .sort();

describe.skipIf(htmlFiles.length === 0)('published content (built HTML)', () => {
  it.each(htmlFiles)('$file has no [PENDIENTE placeholders', ({ html }) => {
    expect(html).not.toContain('[PENDIENTE');
  });

  it.each(htmlFiles)('$file never names Forcast or Cloud And Digital', ({ html }) => {
    expect(findForbiddenNames(html)).toEqual([]);
  });

  it.each(htmlFiles)(
    '$file never lets a numeric range like 13–15 split across lines',
    ({ html }) => {
      // Visible text only: <head> (meta description) and JSON-LD keep the plain range.
      const body = (html.split(/<body\b/)[1] ?? '').replace(/<script\b[\s\S]*?<\/script>/g, '');
      const joiner = '(\u2060|&#8288;|&#x2060;|&NoBreak;)?';
      const ranges = [...body.matchAll(new RegExp(`\\d${joiner}–${joiner}\\d`, 'gi'))];
      // Each side of the dash needs a word joiner (src/lib/rangos.ts).
      expect(ranges.filter(([, before, after]) => !before || !after).map(([r]) => r)).toEqual([]);
    },
  );

  it('builds a page for every published case only', () => {
    const casePages = htmlFiles
      .map(({ file }) => file.match(/^casos\/([^/]+)\/index\.html$/)?.[1])
      .filter(Boolean)
      .sort();
    expect(casePages).toEqual(publishedSlugs);
  });
});
