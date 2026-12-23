/**
 * The three services, in order. Single source for names, durations and copy:
 * the Servicios section and the JSON-LD offers read from here.
 * No prices are published: each client gets a proposal with the value.
 */

export interface Servicio {
  id: 'levantamiento' | 'sistema-a-medida' | 'soporte-evolutivo';
  step: number;
  name: string;
  duration: string;
  description: string;
  /** What the client walks away with (bold line under the description). */
  outcome?: string;
  /** The main service: its card is highlighted in the list. */
  featured?: boolean;
}

export const SERVICIOS: readonly Servicio[] = [
  {
    id: 'levantamiento',
    step: 1,
    name: 'Levantamiento de Procesos',
    duration: '1 semana',
    description:
      'Reviso cómo trabaja tu equipo, diagramo y documento los procesos, e identifico cuáles conviene automatizar primero.',
    outcome: 'Recibes los diagramas, la documentación y un plan con el ahorro estimado.',
  },
  {
    id: 'sistema-a-medida',
    step: 2,
    name: 'Sistema a Medida',
    duration: '2 a 8 semanas',
    description:
      'Construyo la aplicación que reemplaza ese proceso: diseño, desarrollo, puesta en marcha, capacitación y 30 días de seguimiento para corregir errores y fallas.',
    outcome: 'Si contratas el Sistema a Medida, el valor del levantamiento se descuenta.',
    featured: true,
  },
  {
    id: 'soporte-evolutivo',
    step: 3,
    name: 'Soporte Evolutivo',
    duration: 'Mensual',
    description:
      'Mantengo el sistema al día con respaldos, monitoreo, un reporte cada mes y hasta 4 horas de ajustes al mes.',
  },
];

export const SERVICIOS_NOTE =
  'Antes de comenzar, recibes una propuesta con el alcance, el plazo y el valor.';
