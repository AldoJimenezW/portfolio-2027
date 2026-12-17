import { describe, expect, it } from 'vitest';
import { timelineProgress } from './timeline';

describe('timelineProgress', () => {
  it('is 0 while the timeline is below the reading line', () => {
    expect(timelineProgress(800, 400, 1000)).toBe(0);
  });

  it('grows as the timeline scrolls up', () => {
    expect(timelineProgress(400, 400, 1000)).toBeCloseTo(0.5);
  });

  it('is 1 once the whole timeline has passed the reading line', () => {
    expect(timelineProgress(-500, 400, 1000)).toBe(1);
  });

  it('treats an empty timeline as complete', () => {
    expect(timelineProgress(0, 0, 1000)).toBe(1);
  });
});
