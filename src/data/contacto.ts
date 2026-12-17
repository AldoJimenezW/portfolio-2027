/** Contact channels. Single source for the Contacto section, footer and JSON-LD. */

export const EMAIL = 'aldojimenezw@gmail.com';
export const WHATSAPP_NUMBER = '56962997159';
export const WHATSAPP_DISPLAY = '+56 9 6299 7159';
export const LINKEDIN_URL = 'https://www.linkedin.com/in/aldo-jimenez-wiehoff';
export const GITHUB_URL = 'https://github.com/AldoJimenezW';

export function whatsappUrl(message?: string): string {
  const base = `https://wa.me/${WHATSAPP_NUMBER}`;
  return message ? `${base}?text=${encodeURIComponent(message)}` : base;
}

export const WHATSAPP_MESSAGE =
  'Hola Aldo, vi tu sitio y quiero contarte sobre un proceso de mi empresa.';

/** Google Calendar booking page for the 20-minute call: the main contact action. */
export const CALENDAR_URL = 'https://calendar.app.google/ibKrrnSp7BgQrxvN8';
