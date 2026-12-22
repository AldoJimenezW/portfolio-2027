/**
 * Keeps numeric ranges such as "13–15" or "10–15" on one line. Browsers may break a line
 * right after an en dash; a word joiner (U+2060, invisible, ignored by screen readers) on
 * each side of the dash forbids that break. Applied when rendering only: the source text,
 * meta descriptions and JSON-LD keep the plain range. In Markdown bodies, write the same
 * joiner as the entity `&#8288;` (e.g. `13&#8288;–&#8288;15`).
 */
const WORD_JOINER = '\u2060';
const RANGO = /(\d)\s*–\s*(\d)/g;

/** "13–15 minutos" → the same text, with word joiners around the dash so it is never split. */
export function unirRangos(text: string): string {
  return text.replace(RANGO, `$1${WORD_JOINER}–${WORD_JOINER}$2`);
}
