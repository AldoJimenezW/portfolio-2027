import { describe, expect, it } from 'vitest';
import { formatCLP } from '../lib/format';
import { SERVICIOS } from './servicios';

describe('SERVICIOS data', () => {
  it('lists the three services in step order', () => {
    expect(SERVICIOS.map((s) => s.id)).toEqual([
      'auditoria',
      'sistema-a-medida',
      'soporte-evolutivo',
    ]);
    expect(SERVICIOS.map((s) => s.step)).toEqual([1, 2, 3]);
  });

  // Keep in sync with "Prices" in CLAUDE.md. If you change a price on purpose,
  // update CLAUDE.md and this test together.
  it('uses the official "desde" prices (gross CLP)', () => {
    expect(Object.fromEntries(SERVICIOS.map((s) => [s.id, s.priceFrom]))).toEqual({
      auditoria: 250_000,
      'sistema-a-medida': 900_000,
      'soporte-evolutivo': 120_000,
    });
  });

  it('has whole, positive peso amounts that format as CLP', () => {
    for (const { priceFrom } of SERVICIOS) {
      expect(Number.isInteger(priceFrom)).toBe(true);
      expect(priceFrom).toBeGreaterThan(0);
      expect(formatCLP(priceFrom)).toMatch(/^\$\d{1,3}(\.\d{3})+$/);
    }
  });

  it('has a duration and description for every service', () => {
    for (const s of SERVICIOS) {
      expect(s.duration.trim()).not.toBe('');
      expect(s.description.trim()).not.toBe('');
    }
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
