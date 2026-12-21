import type { RoundedRect } from './distanceToRoundedRect';

export const gapBetweenRects = (a: RoundedRect, b: RoundedRect): number =>
  Math.hypot(
    Math.max(0, a.left - b.left - b.width, b.left - a.left - a.width),
    Math.max(0, a.top - b.top - b.height, b.top - a.top - a.height),
  );
