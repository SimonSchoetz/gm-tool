import {
  distanceToRoundedRect,
  type RoundedRect,
} from './distanceToRoundedRect';

export type PointerMove = {
  from: { x: number; y: number };
  to: { x: number; y: number };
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

// Where the move went through the border; `null` when it began and ended on the same side.
export const findCrossing = (
  { from, to, milliseconds }: PointerMove,
  rect: RoundedRect,
): Crossing | null => {
  const isInside = ({ x, y }: { x: number; y: number }) =>
    distanceToRoundedRect(x, y, rect) < 0;
  const wasInside = isInside(from);
  if (wasInside === isInside(to)) return null;

  let before = from;
  let after = to;
  for (let step = 0; step < BISECTION_STEPS; step++) {
    const middle = {
      x: (before.x + after.x) / 2,
      y: (before.y + after.y) / 2,
    };
    if (isInside(middle) === wasInside) before = middle;
    else after = middle;
  }

  return {
    ...after,
    isEntering: !wasInside,
    speed: Math.hypot(to.x - from.x, to.y - from.y) / Math.max(1, milliseconds),
  };
};
