import { describe, expect, it } from 'vitest';
import { findCrossings } from '../findCrossings';
import { roundedRect } from './support/roundedRect';

const outside = { x: 60, y: 120 };
const inside = { x: 180, y: 120 };
const above = { x: 200, y: 60 };

const crossingsOf = (
  from: { x: number; y: number },
  to: { x: number; y: number },
  milliseconds = 100,
) => findCrossings({ from, to, milliseconds }, roundedRect);

describe('findCrossings', () => {
  it('finds the point on the border where an entering move went through it', () => {
    const [crossing, ...others] = crossingsOf(outside, inside);

    expect(crossing.x).toBeCloseTo(roundedRect.left, 1);
    expect(crossing.y).toBeCloseTo(120);
    expect(crossing.isEntering).toBe(true);
    expect(others).toEqual([]);
  });

  it('finds a leaving move too, at the side it left by', () => {
    const [crossing] = crossingsOf({ x: 200, y: 120 }, above);

    expect(crossing.y).toBeCloseTo(roundedRect.top, 1);
    expect(crossing.isEntering).toBe(false);
  });

  it('finds both sides of an element one move jumped over', () => {
    const [entered, left] = crossingsOf({ x: 150, y: 20 }, { x: 150, y: 260 });

    expect(entered.y).toBeCloseTo(roundedRect.top, 1);
    expect(entered.isEntering).toBe(true);
    expect(left.y).toBeCloseTo(roundedRect.top + roundedRect.height, 1);
    expect(left.isEntering).toBe(false);
  });

  it('finds a jump over an element along either axis, and none for a move that stopped short', () => {
    expect(crossingsOf({ x: 50, y: 120 }, { x: 400, y: 120 })).toHaveLength(2);
    expect(crossingsOf({ x: 150, y: 20 }, { x: 150, y: 95 })).toEqual([]);
  });

  it('finds a jump that only cuts a corner, however short the stretch inside', () => {
    expect(crossingsOf({ x: 150, y: 56.5 }, { x: 50, y: 156.5 })).toHaveLength(
      2,
    );
    expect(crossingsOf({ x: 150, y: 55 }, { x: 50, y: 155 })).toEqual([]);
  });

  it('measures the speed of the move', () => {
    expect(crossingsOf(outside, inside, 60)[0].speed).toBeCloseTo(2);
  });

  it('gives a move without a measurable duration a finite speed', () => {
    expect(crossingsOf(outside, inside, 0)[0].speed).toBeCloseTo(120);
  });

  it('finds nothing for a move that passed by or stayed inside', () => {
    expect(crossingsOf(outside, above)).toEqual([]);
    expect(crossingsOf(inside, { x: 220, y: 120 })).toEqual([]);
    expect(crossingsOf({ x: 60, y: 20 }, { x: 400, y: 20 })).toEqual([]);
  });
});
