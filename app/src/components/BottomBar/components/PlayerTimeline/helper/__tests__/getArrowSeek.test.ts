import { describe, expect, it } from 'vitest';
import { getArrowSeek } from '../getArrowSeek';

describe('getArrowSeek', () => {
  it('moves 5 s back on the left and down arrows and forward on the right and up arrows', () => {
    expect(getArrowSeek('ArrowLeft', 30, 100)).toBe(25);
    expect(getArrowSeek('ArrowDown', 30, 100)).toBe(25);
    expect(getArrowSeek('ArrowRight', 30, 100)).toBe(35);
    expect(getArrowSeek('ArrowUp', 30, 100)).toBe(35);
  });

  it('stops at the start and the end of the track', () => {
    expect(getArrowSeek('ArrowLeft', 2, 100)).toBe(0);
    expect(getArrowSeek('ArrowRight', 98, 100)).toBe(100);
  });

  it('answers no jump for another key or an unknown length', () => {
    expect(getArrowSeek('Tab', 30, 100)).toBeNull();
    expect(getArrowSeek('ArrowRight', 30, null)).toBeNull();
  });
});
