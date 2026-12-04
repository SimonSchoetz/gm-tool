import { describe, expect, it } from 'vitest';
import { distanceToRoundedRect } from '../distanceToRoundedRect';
import { roundedRect } from './support/roundedRect';

describe('distanceToRoundedRect', () => {
  it('measures from the straight edge nearest the point', () => {
    expect(distanceToRoundedRect(200, 70, roundedRect)).toBeCloseTo(30);
    expect(distanceToRoundedRect(330, 120, roundedRect)).toBeCloseTo(30);
  });

  it('is negative inside, by the depth below the nearest edge', () => {
    expect(distanceToRoundedRect(200, 108, roundedRect)).toBeCloseTo(-8);
    expect(distanceToRoundedRect(200, 120, roundedRect)).toBeCloseTo(-20);
  });

  it('measures to the rounded corner, which lies inside the square one', () => {
    expect(distanceToRoundedRect(100, 100, roundedRect)).toBeCloseTo(
      Math.hypot(10, 10) - 10,
    );
  });
});
