import {
  RIPPLE_EXIT_SHARE,
  RIPPLE_FULL_SPEED,
  RIPPLE_SLOW_SHARE,
} from '../useBorderFx.constants';

// How strong a crossing's ripple is, 0 to 1: stronger the faster the cursor, between the slow share and full, and a little weaker on leaving.
export const crossingStrength = (speed: number, isEntering: boolean): number =>
  Math.min(1, Math.max(RIPPLE_SLOW_SHARE, speed / RIPPLE_FULL_SPEED)) *
  (isEntering ? 1 : RIPPLE_EXIT_SHARE);
