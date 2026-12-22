/** Pages every end-to-end check runs on. The 404 is any unknown URL. */
export const PAGES = [
  { name: 'home', path: '/' },
  { name: 'caso fintech', path: '/casos/integracion-fintech/' },
  { name: 'privacidad', path: '/privacidad/' },
  { name: '404', path: '/esta-pagina-no-existe/' },
] as const;

export const VIEWPORTS = {
  desktop: { width: 1440, height: 900 },
  tablet: { width: 768, height: 1024 },
  mobile: { width: 390, height: 844 },
} as const;

/** The narrowest phones still in use (iPhone SE 1st gen): checked for layout only. */
export const SMALL_PHONE = { width: 320, height: 568 } as const;

/** Expected HTTP status: the 404 page must really answer 404. */
export const expectedStatus = (path: string) => (path.startsWith('/esta-pagina') ? 404 : 200);
