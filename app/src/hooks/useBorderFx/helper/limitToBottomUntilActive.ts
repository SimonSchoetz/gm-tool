import type { RingSample } from './sampleRing';

export const limitToBottomUntilActive = (
  light: number[],
  samples: RingSample[],
  activeLevel: number,
): number[] =>
  light.map((value, index) =>
    samples[index].side === 'bottom' ? value : value * activeLevel,
  );
