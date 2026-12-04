import {
  RIPPLE_EXIT_SHARE,
  RIPPLE_FULL_SPEED,
  RIPPLE_PEAK,
  RIPPLE_SLOW_SHARE,
  RIPPLE_SPLASH_WIDTH,
  RIPPLE_WAVELENGTH,
  SAMPLE_SPACING,
} from '../useBorderFx.constants';
import type { Wave } from './stepWave';

type Params = {
  // The wave already running on the ring, which the new splash adds to.
  wave: Wave | null;
  count: number;
  // The sample where the cursor crossed.
  index: number;
  isEntering: boolean;
  speed: number;
};

// Dents the ring at the crossing point: inward on entering, outward and a little weaker on leaving, stronger the faster the cursor.
export const splashWave = ({
  wave,
  count,
  index,
  isEntering,
  speed,
}: Params): Wave => {
  const strength = Math.min(
    1,
    Math.max(RIPPLE_SLOW_SHARE, speed / RIPPLE_FULL_SPEED),
  );
  const peak = RIPPLE_PEAK * strength * (isEntering ? -1 : RIPPLE_EXIT_SHARE);

  return {
    u: Array.from({ length: count }, (_, sample) => {
      const apart = Math.abs(sample - index);
      const along = Math.min(apart, count - apart) * SAMPLE_SPACING;
      return (
        (wave?.u[sample] ?? 0) +
        peak *
          Math.exp(-(along ** 2) / (2 * RIPPLE_SPLASH_WIDTH ** 2)) *
          Math.cos((2 * Math.PI * along) / RIPPLE_WAVELENGTH)
      );
    }),
    v: wave ? [...wave.v] : Array.from({ length: count }, () => 0),
  };
};
