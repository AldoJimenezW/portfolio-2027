import { describe, expect, it } from 'vitest';
import { formatCLP, formatUF } from './format';

describe('formatCLP', () => {
  it('formats the service prices with Chilean thousands separators', () => {
    expect(formatCLP(250000)).toBe('$250.000');
    expect(formatCLP(900000)).toBe('$900.000');
    expect(formatCLP(120000)).toBe('$120.000');
  });

  it('rounds to whole pesos', () => {
    expect(formatCLP(1234.6)).toBe('$1.235');
  });

  it('rejects non-finite amounts', () => {
    expect(() => formatCLP(Number.NaN)).toThrow(RangeError);
    expect(() => formatCLP(Number.POSITIVE_INFINITY)).toThrow(RangeError);
  });
});

describe('formatUF', () => {
  it('formats the service prices in UF', () => {
    expect(formatUF(6)).toBe('6 UF');
    expect(formatUF(22)).toBe('22 UF');
    expect(formatUF(3)).toBe('3 UF');
  });

  it('uses a decimal comma and Chilean thousands separators', () => {
    expect(formatUF(2.5)).toBe('2,5 UF');
    expect(formatUF(1250)).toBe('1.250 UF');
  });

  it('rejects negative and non-finite amounts', () => {
    expect(() => formatUF(-1)).toThrow(RangeError);
    expect(() => formatUF(Number.NaN)).toThrow(RangeError);
  });
});
