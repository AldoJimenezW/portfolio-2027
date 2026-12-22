import { z } from 'astro/zod';
import type { SchemaContext } from 'astro/content/config';
import { describe, expect, it } from 'vitest';
import { casoSchema, SUMMARY_MAX } from './casos-schema';
import { findForbiddenNames } from './content-rules';

// Stand-in for Astro's image() helper (it needs the build pipeline).
const image = (() => z.string()) as unknown as SchemaContext['image'];
const schema = casoSchema(image);

const valid = {
  title: 'Integración para una startup fintech',
  slug: 'integracion-fintech',
  summary: 'Crear una operación tomaba 13–15 minutos; ahora toma 10–15 segundos.',
  kind: 'real',
  metric: '15 min → 15 s',
  metricLabel: 'Tiempo para crear cada operación',
  cover: './portada.png',
  coverAlt: 'Pantalla de la plataforma creando una operación',
  tech: ['Node.js', 'TypeScript'],
  order: 1,
};

/** Error messages for `data`, or [] when it is valid. */
function errors(data: Record<string, unknown>): string[] {
  const result = schema.safeParse(data);
  return result.success ? [] : result.error.issues.map((issue) => issue.message);
}

describe('casoSchema', () => {
  it('accepts a valid case and defaults draft to false', () => {
    const result = schema.safeParse(valid);
    expect(result.success).toBe(true);
    expect(result.data?.draft).toBe(false);
  });

  it('accepts an optional linkLabel and rejects an empty one', () => {
    expect(errors({ ...valid, linkLabel: 'Leer el caso fintech' })).toEqual([]);
    expect(errors({ ...valid, linkLabel: '  ' })).toEqual(["linkLabel can't be empty"]);
  });

  it('requires coverAlt with a clear message', () => {
    const withoutAlt: Partial<typeof valid> = { ...valid };
    delete withoutAlt.coverAlt;
    expect(errors(withoutAlt)).toEqual([
      'coverAlt is required: describe the cover image in Spanish',
    ]);
  });

  it('rejects a coverAlt shorter than 15 characters', () => {
    expect(errors({ ...valid, coverAlt: 'Captura' })[0]).toMatch(/coverAlt must be at least 15/);
  });

  it(`rejects a summary longer than ${SUMMARY_MAX} characters`, () => {
    expect(errors({ ...valid, summary: 'a'.repeat(SUMMARY_MAX + 1) })[0]).toMatch(
      /summary must be at most 155/,
    );
    expect(errors({ ...valid, summary: 'a'.repeat(SUMMARY_MAX) })).toEqual([]);
  });

  it('only accepts kind "real" or "demo"', () => {
    expect(errors({ ...valid, kind: 'demo' })).toEqual([]);
    expect(errors({ ...valid, kind: 'caso' })).toEqual(['kind must be "real" or "demo"']);
  });

  it('requires a kebab-case slug', () => {
    expect(errors({ ...valid, slug: 'Integración Fintech' })[0]).toMatch(/slug must be kebab-case/);
  });

  it('only accepts https demo URLs', () => {
    expect(errors({ ...valid, demoUrl: 'https://demo.example.com' })).toEqual([]);
    expect(errors({ ...valid, demoUrl: 'http://demo.example.com' })).toEqual([
      'demoUrl must be an https:// URL',
    ]);
    expect(errors({ ...valid, demoUrl: 'no es una url' })).toEqual([
      'demoUrl must be an https:// URL',
    ]);
  });

  it('needs at least one technology and a whole-number order', () => {
    expect(errors({ ...valid, tech: [] })).toEqual(['tech needs at least one item']);
    expect(errors({ ...valid, order: 1.5 })).toEqual(['order must be a whole number']);
  });

  it('rejects frontmatter that names Forcast or Cloud And Digital', () => {
    expect(errors({ ...valid, title: 'Integración en Forcast' })).toEqual([
      'title names Forcast: real cases must stay anonymized',
    ]);
    expect(errors({ ...valid, tech: ['Node.js', 'Cloud & Digital'] })).toEqual([
      'tech names Cloud And Digital: real cases must stay anonymized',
    ]);
  });
});

describe('findForbiddenNames', () => {
  it('finds the names in any case and common spellings', () => {
    expect(findForbiddenNames('trabajé en FORCAST')).toEqual(['Forcast']);
    expect(findForbiddenNames('Cloud and Digital, Cloud&Digital')).toEqual(['Cloud And Digital']);
    expect(findForbiddenNames('una startup fintech y una agencia digital')).toEqual([]);
  });
});

// Every case file, frontmatter and body. CLAUDE.md forbids these names anywhere on the
// site, so this checks all cases (real and demo), not only real ones.
const caseFiles = import.meta.glob<string>('../content/casos/**/*.md', {
  query: '?raw',
  import: 'default',
  eager: true,
});

describe('case files', () => {
  it('never name Forcast or Cloud And Digital', () => {
    const offenders = Object.entries(caseFiles)
      .map(([file, raw]) => ({ file, found: findForbiddenNames(raw) }))
      .filter(({ found }) => found.length > 0)
      .map(({ file, found }) => `${file}: ${found.join(', ')}`);
    expect(offenders, 'Real cases must stay anonymized (CLAUDE.md)').toEqual([]);
  });
});
