import { RIPPLE_PEAK, SAMPLE_SPACING } from '../useBorderFx.constants';
import { crossingStrength } from './crossingStrength';
import type { Wave } from './stepWave';

const RIPPLE_SPLASH_WIDTH = 13;
const RIPPLE_WAVELENGTH = 182;

type Params = {
  wave: Wave | null;
  count: number;
  index: number;
  isEntering: boolean;
  speed: number;
};

export const splashWave = ({
  wave,
  count,
  index,
  isEntering,
  speed,
}: Params): Wave => {
  const peak =
    RIPPLE_PEAK * crossingStrength(speed, isEntering) * (isEntering ? -1 : 1);

  return {
    displacements: Array.from({ length: count }, (_, sample) => {
      const apart = Math.abs(sample - index);
      const along = Math.min(apart, count - apart) * SAMPLE_SPACING;
      return (
        (wave?.displacements[sample] ?? 0) +
        peak *
          Math.exp(-(along ** 2) / (2 * RIPPLE_SPLASH_WIDTH ** 2)) *
          Math.cos((2 * Math.PI * along) / RIPPLE_WAVELENGTH)
      );
    }),
    velocities: wave
      ? [...wave.velocities]
      : Array.from({ length: count }, () => 0),
  };
};
