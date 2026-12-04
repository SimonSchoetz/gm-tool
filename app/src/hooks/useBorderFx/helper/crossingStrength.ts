import {
  RIPPLE_EXIT_SHARE,
  RIPPLE_FULL_STRENGTH_PX_PER_MS,
  RIPPLE_SLOW_SHARE,
} from '../useBorderFx.constants';

export const crossingStrength = (speed: number, isEntering: boolean): number =>
  Math.min(
    1,
    Math.max(RIPPLE_SLOW_SHARE, speed / RIPPLE_FULL_STRENGTH_PX_PER_MS),
  ) * (isEntering ? 1 : RIPPLE_EXIT_SHARE);
