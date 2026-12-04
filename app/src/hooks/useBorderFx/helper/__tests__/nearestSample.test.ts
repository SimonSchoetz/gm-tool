import { describe, expect, it } from 'vitest';
import { nearestSample } from '../nearestSample';
import { sampleRing } from '../sampleRing';

describe('nearestSample', () => {
  it('picks the ring sample closest to a point on the border', () => {
    const samples = sampleRing(100, 40, 10);

    const picked = samples[nearestSample(samples, 100, 20)];

    expect(picked.x).toBeCloseTo(99.5);
    expect(Math.abs(picked.y - 20)).toBeLessThan(2);
  });
});
