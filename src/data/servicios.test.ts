import { describe, expect, it } from 'vitest';
import { formatUF } from '../lib/format';
import { SERVICIOS } from './servicios';

describe('SERVICIOS data', () => {
  it('lists the three services in step order', () => {
    expect(SERVICIOS.map((s) => s.id)).toEqual([
      'levantamiento',
      'sistema-a-medida',
      'soporte-evolutivo',
    ]);
    expect(SERVICIOS.map((s) => s.step)).toEqual([1, 2, 3]);
  });

  // Keep in sync with "Prices" in CLAUDE.md. If you change a price on purpose,
  // update CLAUDE.md and this test together.
  it('uses the official "desde" prices (gross UF)', () => {
    expect(Object.fromEntries(SERVICIOS.map((s) => [s.id, s.priceFrom]))).toEqual({
      levantamiento: 6,
      'sistema-a-medida': 22,
      'soporte-evolutivo': 3,
    });
  });

  it('has positive UF amounts that format as UF', () => {
    for (const { priceFrom } of SERVICIOS) {
      expect(priceFrom).toBeGreaterThan(0);
      expect(formatUF(priceFrom)).toMatch(/^\d{1,3}(\.\d{3})*(,\d{1,2})? UF$/);
    }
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
    expect(SERVICIOS.filter((s) => s.per === 'mes').map((s) => s.id)).toEqual([
      'soporte-evolutivo',
    ]);
  });

  it('highlights exactly one service', () => {
    expect(SERVICIOS.filter((s) => s.featured).map((s) => s.id)).toEqual(['sistema-a-medida']);
  });
});
