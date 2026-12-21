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
  speed: number;
};

const BISECTION_STEPS = 14;
const SEARCH_STEPS = 40;

export const findCrossings = (
  { from, to, milliseconds }: PointerMove,
  rect: RoundedRect,
): Crossing[] => {
  const isInside = ({ x, y }: Point) => distanceToRoundedRect(x, y, rect) < 0;
  const length = Math.hypot(to.x - from.x, to.y - from.y);
  const speed = length / Math.max(1, milliseconds);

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

  const along = (share: number): Point => ({
    x: from.x + (to.x - from.x) * share,
    y: from.y + (to.y - from.y) * share,
  });
  const depth = (share: number) => {
    const { x, y } = along(share);
    return distanceToRoundedRect(x, y, rect);
  };
  let low = 0;
  let high = 1;
  for (let step = 0; step < SEARCH_STEPS; step++) {
    const third = (high - low) / 3;
    if (depth(low + third) < depth(high - third)) high -= third;
    else low += third;
  }
  const deepest = along((low + high) / 2);

  return isInside(deepest)
    ? [crossingBetween(from, deepest), crossingBetween(deepest, to)]
    : [];
};
