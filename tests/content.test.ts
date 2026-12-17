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

  it('builds a page for every published case only', () => {
    const casePages = htmlFiles
      .map(({ file }) => file.match(/^casos\/([^/]+)\/index\.html$/)?.[1])
      .filter(Boolean)
      .sort();
    expect(casePages).toEqual(publishedSlugs);
  });
});
