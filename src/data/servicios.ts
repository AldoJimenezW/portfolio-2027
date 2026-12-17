/**
 * The three services, in order. Single source for prices and durations:
 * the Servicios section (and later the JSON-LD offers) read from here.
 * Prices are gross CLP ("desde"), as listed in CLAUDE.md.
 */

export interface Servicio {
  id: 'auditoria' | 'sistema-a-medida' | 'soporte-evolutivo';
  step: number;
  name: string;
  duration: string;
  description: string;
  /** Starting price in CLP, gross. */
  priceFrom: number;
  /** Set for recurring services, e.g. "mes" → "$120.000 / mes". */
  per?: 'mes';
  /** Highlighted card, with a badge. */
  featured?: { badge: string };
}

export const SERVICIOS: readonly Servicio[] = [
  {
    id: 'auditoria',
    step: 1,
    name: 'Auditoría de Procesos',
    duration: '1 semana',
    description:
      'Reviso cómo trabaja tu equipo, encuentro los procesos que más tiempo cuestan y te entrego un plan con ahorro estimado y costo.',
    priceFrom: 250_000,
  },
  {
    id: 'sistema-a-medida',
    step: 2,
    name: 'Sistema a Medida',
    duration: '2 a 8 semanas',
    description:
      'Construyo la aplicación que reemplaza ese proceso: diseño, desarrollo, puesta en marcha, capacitación y 30 días de garantía.',
    priceFrom: 900_000,
    featured: { badge: 'El paso central' },
  },
  {
    id: 'soporte-evolutivo',
    step: 3,
    name: 'Soporte Evolutivo',
    duration: 'Mensual',
    description:
      'Mantengo el sistema al día con ajustes, respaldos, monitoreo y un reporte cada mes.',
    priceFrom: 120_000,
    per: 'mes',
  },
];

export const SERVICIOS_NOTE =
  'Valores brutos en pesos chilenos, con boleta de honorarios. Si contratas el Sistema a Medida, la auditoría se descuenta.';
