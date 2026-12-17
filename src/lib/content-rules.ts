/**
 * Content rules from CLAUDE.md that code can check.
 * Real cases are anonymized: these employer/client names must never appear on the site.
 */
const FORBIDDEN_NAMES: readonly { name: string; pattern: RegExp }[] = [
  { name: 'Forcast', pattern: /forcast/i },
  { name: 'Cloud And Digital', pattern: /cloud\s*(?:and|&|y)\s*digital/i },
];

/** Returns the forbidden names found in `text` (empty when the text is clean). */
export function findForbiddenNames(text: string): string[] {
  return FORBIDDEN_NAMES.filter(({ pattern }) => pattern.test(text)).map(({ name }) => name);
}
