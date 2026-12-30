// @vitest-environment node
import { describe, expect, it } from 'vitest';
import { getFadeGain } from '../getFadeGain';

describe('getFadeGain', () => {
  it('runs from silence to full on the way in and from full to silence on the way out, holding outside the fade', () => {
    expect([-1, 0, 1, 2].map((p) => getFadeGain('in', p))).toEqual([
      0, 0, 1, 1,
    ]);
    for (const [progress, gain] of [
      [-1, 1],
      [0, 1],
      [1, 0],
      [2, 0],
    ]) {
      expect(getFadeGain('out', progress)).toBeCloseTo(gain);
    }
  });

  it('keeps the two sounds of a cross-fade as loud together as one', () => {
    const power = getFadeGain('in', 0.25) ** 2 + getFadeGain('out', 0.25) ** 2;

    expect(power).toBeCloseTo(1);
  });
});
