import { RIPPLE_PEAK } from '../useBorderFx.constants';

const RIPPLE_LIGHT = 0.5;

export const addWaveLight = (
  light: number[],
  displacements: number[],
): number[] =>
  light.map((value, index) =>
    Math.min(
      1,
      value +
        RIPPLE_LIGHT *
          Math.min(1, Math.abs(displacements[index]) / (RIPPLE_PEAK / 2)),
    ),
  );
