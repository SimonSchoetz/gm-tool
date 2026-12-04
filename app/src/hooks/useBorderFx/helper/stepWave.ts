import { SAMPLE_SPACING } from '../useBorderFx.constants';

const RIPPLE_PX_PER_SECOND = 170;
const RIPPLE_DAMPING = 3.2;
const RIPPLE_RESTORING = 8;

export type Wave = { displacements: number[]; velocities: number[] };

const CALM_DISPLACEMENT = 0.04;
const CALM_VELOCITY = 0.6;

export const stepWave = (wave: Wave, seconds: number): Wave | null => {
  const displacements = [...wave.displacements];
  const velocities = [...wave.velocities];
  const count = displacements.length;
  // A single step is unstable on slow frames.
  const steps = Math.max(
    1,
    Math.ceil((seconds * RIPPLE_PX_PER_SECOND * 1.3) / SAMPLE_SPACING),
  );
  const h = seconds / steps;
  const stiffness = (RIPPLE_PX_PER_SECOND / SAMPLE_SPACING) ** 2;

  for (let step = 0; step < steps; step++) {
    for (let i = 0; i < count; i++) {
      const curvature =
        displacements[(i + count - 1) % count] -
        2 * displacements[i] +
        displacements[(i + 1) % count];
      velocities[i] +=
        (stiffness * curvature -
          RIPPLE_RESTORING ** 2 * displacements[i] -
          RIPPLE_DAMPING * velocities[i]) *
        h;
    }
    for (let i = 0; i < count; i++) displacements[i] += velocities[i] * h;
  }

  const isCalm =
    displacements.every((value) => Math.abs(value) < CALM_DISPLACEMENT) &&
    velocities.every((value) => Math.abs(value) < CALM_VELOCITY);
  return isCalm ? null : { displacements, velocities };
};
