import { describe, expect, it } from 'vitest';
import { formatCLP } from './format';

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
