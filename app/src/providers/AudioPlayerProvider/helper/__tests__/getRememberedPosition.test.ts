import { describe, expect, it } from 'vitest';
import { getRememberedPosition } from '../getRememberedPosition';

describe('getRememberedPosition', () => {
  it('keeps the exact position while paused and steps of 3 s while playing', () => {
    expect(getRememberedPosition(false, 7.5, 0)).toBe(7.5);
    expect(getRememberedPosition(true, 7.5, 0)).toBe(6);
  });

  it('keeps a jump as it is until playback passes the next step', () => {
    expect(getRememberedPosition(true, 8, 7.5)).toBe(7.5);
    expect(getRememberedPosition(true, 9.2, 7.5)).toBe(9);
  });
});
