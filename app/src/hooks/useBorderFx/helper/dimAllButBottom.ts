import type { RingSample } from './sampleRing';

export const dimAllButBottom = (
  light: number[],
  samples: RingSample[],
  hoverLevel: number,
): number[] =>
  light.map((value, index) =>
    samples[index].side === 'bottom' ? value : value * hoverLevel,
  );
