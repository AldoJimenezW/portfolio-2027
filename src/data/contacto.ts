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

/**
 * Booking link for "Agenda 20 minutos" (Cal.com, Calendly, Google Calendar…).
 * `null` until Aldo sets one: the button then opens WhatsApp asking for a slot.
 */
export const CALENDAR_URL: string | null = 'https://calendar.app.google/ibKrrnSp7BgQrxvN8';

export const CALENDAR_FALLBACK_MESSAGE =
  'Hola Aldo, quiero agendar 20 minutos para conversar sobre un proceso de mi empresa.';

export const bookingUrl = CALENDAR_URL ?? whatsappUrl(CALENDAR_FALLBACK_MESSAGE);
