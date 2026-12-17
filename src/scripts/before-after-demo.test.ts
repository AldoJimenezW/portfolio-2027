import { describe, expect, it } from 'vitest';
import { isDemoState, nextState } from './before-after-demo';

describe('before/after demo state', () => {
  it('alternates between before and after', () => {
    expect(nextState('before')).toBe('after');
    expect(nextState('after')).toBe('before');
  });

  it('only accepts known states', () => {
    expect(isDemoState('before')).toBe(true);
    expect(isDemoState('after')).toBe(true);
    for (const value of ['', 'antes', undefined, null, 1]) {
      expect(isDemoState(value)).toBe(false);
    }
  });
});
