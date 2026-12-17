import { describe, expect, it } from 'vitest';
import { matchesFilter, nextTabIndex } from './case-filter';

describe('matchesFilter', () => {
  it('shows every card for "all"', () => {
    expect(matchesFilter('real', 'all')).toBe(true);
    expect(matchesFilter('demo', 'all')).toBe(true);
  });

  it('shows only the matching kind otherwise', () => {
    expect(matchesFilter('real', 'real')).toBe(true);
    expect(matchesFilter('demo', 'real')).toBe(false);
    expect(matchesFilter('demo', 'demo')).toBe(true);
    expect(matchesFilter(undefined, 'demo')).toBe(false);
  });
});

describe('nextTabIndex', () => {
  it('moves with the arrow keys and wraps around', () => {
    expect(nextTabIndex('ArrowRight', 0, 3)).toBe(1);
    expect(nextTabIndex('ArrowRight', 2, 3)).toBe(0);
    expect(nextTabIndex('ArrowLeft', 0, 3)).toBe(2);
    expect(nextTabIndex('ArrowLeft', 2, 3)).toBe(1);
  });

  it('jumps with Home and End', () => {
    expect(nextTabIndex('Home', 2, 3)).toBe(0);
    expect(nextTabIndex('End', 0, 3)).toBe(2);
  });

  it('ignores other keys', () => {
    expect(nextTabIndex('Enter', 1, 3)).toBeNull();
    expect(nextTabIndex('ArrowDown', 1, 3)).toBeNull();
  });
});
