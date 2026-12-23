import { describe, expect, it } from 'vitest';
import { SERVICIOS, SERVICIOS_NOTE } from './servicios';

describe('SERVICIOS data', () => {
  it('lists the three services in step order', () => {
    expect(SERVICIOS.map((s) => s.id)).toEqual([
      'levantamiento',
      'sistema-a-medida',
      'soporte-evolutivo',
    ]);
    expect(SERVICIOS.map((s) => s.step)).toEqual([1, 2, 3]);
  });

  // Prices are not published (see "Content rules" in CLAUDE.md).
  it('publishes no prices in the service copy or the note', () => {
    const copy = JSON.stringify([SERVICIOS, SERVICIOS_NOTE]);
    expect(copy).not.toMatch(/\bUF\b|\$\s?\d|desde \d|price|precio/i);
    expect(SERVICIOS_NOTE).toBe(
      'Antes de comenzar, recibes una propuesta con el alcance, el plazo y el valor.',
    );
  });

  it('discounts the levantamiento when the client hires the Sistema a Medida', () => {
    expect(SERVICIOS.find((s) => s.id === 'sistema-a-medida')?.outcome).toBe(
      'Si contratas el Sistema a Medida, el valor del levantamiento se descuenta.',
    );
  });

  it('has a duration and description for every service', () => {
    for (const s of SERVICIOS) {
      expect(s.duration.trim()).not.toBe('');
      expect(s.description.trim()).not.toBe('');
    }
  });

  it('says the Levantamiento delivers diagrams, documentation and an estimated saving', () => {
    const levantamiento = SERVICIOS.find((s) => s.id === 'levantamiento');
    expect(levantamiento?.duration).toBe('1 semana');
    expect(levantamiento?.description).toMatch(/diagramo y documento los procesos/);
    expect(levantamiento?.outcome).toBe(
      'Recibes los diagramas, la documentación y un plan con el ahorro estimado.',
    );
  });

  it('marks only Soporte Evolutivo as monthly', () => {
    expect(SERVICIOS.filter((s) => s.duration === 'Mensual').map((s) => s.id)).toEqual([
      'soporte-evolutivo',
    ]);
  });

  it('highlights exactly one service', () => {
    expect(SERVICIOS.filter((s) => s.featured).map((s) => s.id)).toEqual(['sistema-a-medida']);
  });
});
