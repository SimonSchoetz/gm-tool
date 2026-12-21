import type { RingSample } from './sampleRing';

export const nearestSample = (
  samples: RingSample[],
  x: number,
  y: number,
): number => {
  const distances = samples.map((sample) =>
    Math.hypot(sample.x - x, sample.y - y),
  );
  return distances.indexOf(Math.min(...distances));
};
