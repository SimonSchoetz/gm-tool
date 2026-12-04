import {
  distanceToRoundedRect,
  type RoundedRect,
} from './distanceToRoundedRect';

type Point = { x: number; y: number };

export type PointerMove = {
  from: Point;
  to: Point;
  milliseconds: number;
};

type Crossing = {
  x: number;
  y: number;
  isEntering: boolean;
  // CSS px per millisecond.
  speed: number;
};

// Each step halves the stretch of the move that holds the crossing point.
const BISECTION_STEPS = 14;

// Where the move went through the border, in the order it did: once when it ends on the other side, twice when it jumped over the element, not at all otherwise.
export const findCrossings = (
  { from, to, milliseconds }: PointerMove,
  rect: RoundedRect,
): Crossing[] => {
  const isInside = ({ x, y }: Point) => distanceToRoundedRect(x, y, rect) < 0;
  const length = Math.hypot(to.x - from.x, to.y - from.y);
  const speed = length / Math.max(1, milliseconds);

  // The point just past the border between two points on different sides of it.
  const crossingBetween = (start: Point, end: Point): Crossing => {
    const startsInside = isInside(start);
    let before = start;
    let after = end;
    for (let step = 0; step < BISECTION_STEPS; step++) {
      const middle = {
        x: (before.x + after.x) / 2,
        y: (before.y + after.y) / 2,
      };
      if (isInside(middle) === startsInside) before = middle;
      else after = middle;
    }
    return { ...after, isEntering: !startsInside, speed };
  };

  if (isInside(from) !== isInside(to)) return [crossingBetween(from, to)];
  if (isInside(from)) return [];

  // Fine enough that no move through the element's body falls between two of the points tried.
  const stride = Math.max(1, Math.min(rect.width, rect.height) / 2);
  const count = Math.ceil(length / stride);
  const passed = Array.from({ length: count }, (_, index) => ({
    x: from.x + ((to.x - from.x) * index) / count,
    y: from.y + ((to.y - from.y) * index) / count,
  })).filter(isInside);

  return passed.length === 0
    ? []
    : [crossingBetween(from, passed[0]), crossingBetween(passed[0], to)];
};
