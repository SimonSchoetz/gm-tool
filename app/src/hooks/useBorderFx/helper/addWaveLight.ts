import { RIPPLE_LIGHT, RIPPLE_PEAK } from '../useBorderFx.constants';

// The moving part of a border catches light, fully from half the splash's peak displacement on.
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
