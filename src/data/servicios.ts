/**
 * The three services, in order. Single source for prices and durations:
 * the Servicios section (and later the JSON-LD offers) read from here.
 * Prices are gross, in UF ("desde"), as listed in CLAUDE.md.
 */

export interface Servicio {
  id: 'levantamiento' | 'sistema-a-medida' | 'soporte-evolutivo';
  step: number;
  name: string;
  duration: string;
  description: string;
  /** Starting price in UF, gross. */
  priceFrom: number;
  /** What the client walks away with (bold line under the description). */
  outcome?: string;
  /** Set for recurring services, e.g. "mes" → "$120.000 / mes". */
  per?: 'mes';
  /** The main service: its row is highlighted in the price list. */
  featured?: boolean;
}

export const SERVICIOS: readonly Servicio[] = [
  {
    id: 'levantamiento',
    step: 1,
    name: 'Levantamiento de Procesos',
    duration: '1 semana',
    description:
      'Reviso cómo trabaja tu equipo, encuentro los procesos que más tiempo cuestan y te entrego un plan con su costo y el ahorro estimado, en tiempo o en dinero.',
    outcome:
      'Al final sabes qué automatizar primero, cuánto costaría y una estimación de lo que ahorrarías.',
    priceFrom: 6,
  },
  {
    id: 'sistema-a-medida',
    step: 2,
    name: 'Sistema a Medida',
    duration: '2 a 8 semanas',
    description:
      'Construyo la aplicación que reemplaza ese proceso: diseño, desarrollo, puesta en marcha, capacitación y 30 días de seguimiento para corregir errores y fallas.',
    outcome: 'Si lo contratas, el levantamiento se descuenta.',
    priceFrom: 22,
    featured: true,
  },
  {
    id: 'soporte-evolutivo',
    step: 3,
    name: 'Soporte Evolutivo',
    duration: 'Mensual',
    description:
      'Mantengo el sistema al día con respaldos, monitoreo, un reporte cada mes y hasta 4 horas de ajustes al mes.',
    priceFrom: 3,
    per: 'mes',
  },
];

export const SERVICIOS_NOTE = 'Valores brutos en UF, con boleta de honorarios.';
