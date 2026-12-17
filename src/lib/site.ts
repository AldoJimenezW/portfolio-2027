/** Site-wide data shared by the layout, nav and footer. */

export const SITE = {
  name: 'Operación Digital',
  tagline: 'Aplicaciones a medida para pymes',
  description:
    'Reemplazo procesos manuales de pymes chilenas (planillas, WhatsApp, correos) por aplicaciones simples hechas a la medida.',
  locale: 'es_CL',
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

export const CTA = { label: 'Agenda una auditoría', href: '/#contacto' } as const;

/** Contact channels. */
export const CONTACT_LINKS: readonly NavLink[] = [
  { label: 'aldojimenezw@gmail.com', href: 'mailto:aldojimenezw@gmail.com' },
  { label: 'WhatsApp', href: 'https://wa.me/56962997159' },
  { label: 'LinkedIn', href: 'https://www.linkedin.com/in/aldo-jimenez-wiehoff' },
  { label: 'GitHub', href: 'https://github.com/AldoJimenezW' },
];

/**
 * Portfolio PDF in public/. `null` until the file exists: the page then shows a
 * [PENDIENTE] placeholder instead of a broken download link.
 */
export const PORTFOLIO_PDF: string | null = '/portafolio-aldo-jimenez-wiehoff.pdf';
