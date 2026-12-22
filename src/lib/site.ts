import { CALENDAR_URL, EMAIL, GITHUB_URL, LINKEDIN_URL, whatsappUrl } from '../data/contacto';

/** Site-wide data shared by the layout, nav and footer. */

export const SITE = {
  name: 'Operación Digital',
  tagline: 'Aplicaciones a medida para pymes',
  description:
    'Reemplazo procesos manuales de pymes chilenas (planillas, WhatsApp, correos) por aplicaciones simples hechas a la medida.',
  locale: 'es_CL',
  /** Home page <title> (≤ 60 characters). Other pages use "<title> · Operación Digital". */
  homeTitle: 'Aldo Jiménez · Aplicaciones a medida para pymes en Chile',
} as const;

/** The person behind the practice, for structured data. */
export const PERSON = {
  name: 'Aldo Jiménez Wiehoff',
  jobTitle: 'Ingeniero Civil Informático',
  alumniOf: 'Universidad Adolfo Ibáñez',
} as const;

export interface NavLink {
  label: string;
  href: string;
}

/** Home sections. Absolute (/#id) so they also work from other pages. */
export const NAV_LINKS: readonly NavLink[] = [
  { label: 'Sobre mí', href: '/#sobre-mi' },
  { label: 'Servicios', href: '/#servicios' },
  { label: 'Casos', href: '/#casos' },
  { label: 'Proceso', href: '/#proceso' },
  { label: 'Contacto', href: '/#contacto' },
];

/** Main call to action: the 20-minute call, booked on Google Calendar (opens in a new tab). */
export const CTA = { label: 'Agenda 20 minutos', href: CALENDAR_URL } as const;

/** Contact channels. */
export const CONTACT_LINKS: readonly NavLink[] = [
  { label: EMAIL, href: `mailto:${EMAIL}` },
  { label: 'WhatsApp', href: whatsappUrl() },
  { label: 'LinkedIn', href: LINKEDIN_URL },
  { label: 'GitHub', href: GITHUB_URL },
];

/**
 * Portfolio PDF in public/. `null` until the file exists: the page then shows a
 * [PENDIENTE] placeholder instead of a broken download link.
 */
export const PORTFOLIO_PDF: string | null = '/portafolio-aldo-jimenez-wiehoff.pdf';
