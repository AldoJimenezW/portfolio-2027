import { z } from 'astro/zod';
import type { SchemaContext } from 'astro/content/config';
import { findForbiddenNames } from './content-rules';

export const SUMMARY_MAX = 155;
export const COVER_ALT_MIN = 15;
export const CASO_VISUALS = [
  'race',
  'gauge',
  'nodes',
  'orders',
  'approvals',
  'report',
  'generic',
] as const;
export type CasoVisual = (typeof CASO_VISUALS)[number];

const text = (field: string) =>
  z
    .string({ error: `${field} is required` })
    .trim()
    .min(1, { error: `${field} can't be empty` });

/**
 * Frontmatter schema for src/content/casos/*.md. Kept apart from content.config.ts
 * (which needs the Astro runtime) so it can be unit-tested.
 */
export function casoSchema(image: SchemaContext['image']) {
  return z
    .object({
      title: text('title'),
      slug: z.string({ error: 'slug is required' }).regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, {
        error: 'slug must be kebab-case (lowercase letters, numbers and hyphens)',
      }),
      summary: text('summary').max(SUMMARY_MAX, {
        error: `summary must be at most ${SUMMARY_MAX} characters (it is the page's meta description)`,
      }),
      kind: z.enum(['real', 'demo'], { error: 'kind must be "real" or "demo"' }),
      metric: text('metric'),
      metricLabel: text('metricLabel'),
      /** Short text for links to the case, e.g. "Leer el caso fintech". */
      linkLabel: text('linkLabel').optional(),
      cover: image(),
      coverAlt: z
        .string({ error: 'coverAlt is required: describe the cover image in Spanish' })
        .trim()
        .min(COVER_ALT_MIN, {
          error: `coverAlt must be at least ${COVER_ALT_MIN} characters and describe the image`,
        }),
      tech: z
        .array(text('tech item'), { error: 'tech must be a list of technologies' })
        .min(1, { error: 'tech needs at least one item' }),
      demoUrl: z.url({ protocol: /^https$/, error: 'demoUrl must be an https:// URL' }).optional(),
      order: z
        .number({ error: 'order must be a number' })
        .int({ error: 'order must be a whole number' })
        .nonnegative({ error: 'order must be 0 or more' }),
      draft: z.boolean({ error: 'draft must be true or false' }).default(false),
      /** Mini illustration used on the home card and the generated cover/OG images. */
      visual: z
        .enum(CASO_VISUALS, { error: `visual must be one of: ${CASO_VISUALS.join(', ')}` })
        .default('generic'),
      /** Optional before/after "race" on the case page (real, measured times only). */
      race: z
        .object({
          caption: text('race.caption'),
          before: text('race.before'),
          after: text('race.after'),
        })
        .optional(),
      /** Dates for the Article JSON-LD. Leave unset if unknown: never guess them. */
      datePublished: z.coerce
        .date({ error: 'datePublished must be a date (YYYY-MM-DD)' })
        .optional(),
      dateModified: z.coerce.date({ error: 'dateModified must be a date (YYYY-MM-DD)' }).optional(),
    })
    .superRefine((data, ctx) => {
      // Anonymization (CLAUDE.md): checked on every text field of the frontmatter.
      // The Markdown body is checked by src/lib/casos-schema.test.ts.
      const fields = { ...data, linkLabel: data.linkLabel ?? '', tech: data.tech.join(' ') };
      for (const key of [
        'title',
        'summary',
        'metric',
        'metricLabel',
        'linkLabel',
        'coverAlt',
        'tech',
      ] as const) {
        const found = findForbiddenNames(fields[key]);
        if (found.length > 0) {
          ctx.addIssue({
            code: 'custom',
            path: [key],
            message: `${key} names ${found.join(' and ')}: real cases must stay anonymized`,
          });
        }
      }
    });
}

export type Caso = z.infer<ReturnType<typeof casoSchema>>;
