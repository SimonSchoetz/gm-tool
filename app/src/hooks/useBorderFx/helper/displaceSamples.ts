import type { RingSample } from './sampleRing';

export const displaceSamples = (
  samples: RingSample[],
  displacements: number[],
): RingSample[] =>
  samples.map((sample, index) => ({
    ...sample,
    x: sample.x + sample.nx * displacements[index],
    y: sample.y + sample.ny * displacements[index],
  }));
