import { getCollection, type CollectionEntry } from 'astro:content';

export type CasoEntry = CollectionEntry<'casos'>;

/** Published cases (drafts excluded), in `order`. Drafts never get a page or a card. */
export async function getPublishedCasos(): Promise<CasoEntry[]> {
  const casos = await getCollection('casos', ({ data }) => !data.draft);
  return casos.sort((a, b) => a.data.order - b.data.order);
}

/** Visible label for a case kind. Demos are always labeled "Demo" (CLAUDE.md). */
export function kindLabel(kind: CasoEntry['data']['kind']): string {
  return kind === 'demo' ? 'Demo' : 'Caso real';
}
