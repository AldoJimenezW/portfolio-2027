import { describe, expect, it } from 'vitest';
import { unirRangos } from './rangos';

const WJ = '\u2060';

describe('unirRangos', () => {
  it('joins both sides of the en dash in numeric ranges', () => {
    expect(unirRangos('pasó de 13–15 minutos a 10–15 segundos')).toBe(
      `pasó de 13${WJ}–${WJ}15 minutos a 10${WJ}–${WJ}15 segundos`,
    );
  });

  it('keeps the visible text the same once the joiners are removed', () => {
    const text = 'Antes 13–15 min, después 10–15 s.';
    expect(unirRangos(text).replaceAll(WJ, '')).toBe(text);
  });

  it('leaves text without numeric ranges untouched', () => {
    expect(unirRangos('Antes, hasta 15 minutos')).toBe('Antes, hasta 15 minutos');
    expect(unirRangos('15 min → 15 s')).toBe('15 min → 15 s');
  });
});
