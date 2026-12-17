import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { casoSchema } from './lib/casos-schema';

/** Case studies: one Markdown file per case in src/content/casos/. */
const casos = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/casos' }),
  schema: ({ image }) => casoSchema(image),
});

export const collections = { casos };
