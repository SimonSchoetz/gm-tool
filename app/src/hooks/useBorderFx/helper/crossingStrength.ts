const RIPPLE_EXIT_SHARE = 0.95;
const RIPPLE_FULL_STRENGTH_PX_PER_MS = 1.2;
const RIPPLE_SLOW_SHARE = 0.35;

export const crossingStrength = (speed: number, isEntering: boolean): number =>
  Math.min(
    1,
    Math.max(RIPPLE_SLOW_SHARE, speed / RIPPLE_FULL_STRENGTH_PX_PER_MS),
  ) * (isEntering ? 1 : RIPPLE_EXIT_SHARE);
