import { describe, expect, it } from 'vitest';
import { findCrossing } from '../findCrossing';
import { roundedRect } from './support/roundedRect';

const outside = { x: 60, y: 120 };
const inside = { x: 180, y: 120 };
const above = { x: 200, y: 60 };

describe('findCrossing', () => {
  it('finds the point on the border where an entering move went through it', () => {
    const crossing = findCrossing(
      { from: outside, to: inside, milliseconds: 100 },
      roundedRect,
    );

    expect(crossing?.x).toBeCloseTo(roundedRect.left, 1);
    expect(crossing?.y).toBeCloseTo(120);
    expect(crossing?.isEntering).toBe(true);
  });

  it('finds a leaving move too, at the side it left by', () => {
    const crossing = findCrossing(
      { from: { x: 200, y: 120 }, to: above, milliseconds: 100 },
      roundedRect,
    );

    expect(crossing?.y).toBeCloseTo(roundedRect.top, 1);
    expect(crossing?.isEntering).toBe(false);
  });

  it('measures the speed of the move', () => {
    const crossing = findCrossing(
      { from: outside, to: inside, milliseconds: 60 },
      roundedRect,
    );

    expect(crossing?.speed).toBeCloseTo(2);
  });

  it('gives a move without a measurable duration a finite speed', () => {
    const crossing = findCrossing(
      { from: outside, to: inside, milliseconds: 0 },
      roundedRect,
    );

    expect(crossing?.speed).toBeCloseTo(120);
  });

  it('is nothing for a move that stayed on one side', () => {
    expect(
      findCrossing({ from: outside, to: above, milliseconds: 16 }, roundedRect),
    ).toBeNull();
    expect(
      findCrossing(
        { from: inside, to: { x: 220, y: 120 }, milliseconds: 16 },
        roundedRect,
      ),
    ).toBeNull();
  });
});
