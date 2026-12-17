/** Matches absolute http(s) links, i.e. links that leave the site. */
export function isExternal(href: string): boolean {
  return /^https?:\/\//i.test(href);
}

/** `rel` for a link: external links never get access to `window.opener` or the referrer. */
export function linkRel(href: string): string | undefined {
  return isExternal(href) ? 'noopener noreferrer' : undefined;
}
