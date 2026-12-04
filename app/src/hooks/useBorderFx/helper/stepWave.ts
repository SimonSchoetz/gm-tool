import {
  RIPPLE_DAMPING,
  RIPPLE_RESTORING,
  RIPPLE_SPEED,
  SAMPLE_SPACING,
} from '../useBorderFx.constants';

// The displacement `u` of each ring sample along its outward normal, and its velocity `v`.
export type Wave = { u: number[]; v: number[] };

// Below both, a wave no longer shows.
const CALM_DISPLACEMENT = 0.04;
const CALM_VELOCITY = 0.6;

// Advances a damped wave on the closed ring, pulled back to rest; `null` once it has calmed.
export const stepWave = (wave: Wave, seconds: number): Wave | null => {
  const u = [...wave.u];
  const v = [...wave.v];
  const count = u.length;
  // The integration stays stable only while a step carries the wave less than the sample spacing.
  const steps = Math.max(
    1,
    Math.ceil((seconds * RIPPLE_SPEED * 1.3) / SAMPLE_SPACING),
  );
  const h = seconds / steps;
  const stiffness = (RIPPLE_SPEED / SAMPLE_SPACING) ** 2;

  for (let step = 0; step < steps; step++) {
    for (let i = 0; i < count; i++) {
      const curvature =
        u[(i + count - 1) % count] - 2 * u[i] + u[(i + 1) % count];
      v[i] +=
        (stiffness * curvature -
          RIPPLE_RESTORING ** 2 * u[i] -
          RIPPLE_DAMPING * v[i]) *
        h;
    }
    for (let i = 0; i < count; i++) u[i] += v[i] * h;
  }

  const isCalm =
    u.every((value) => Math.abs(value) < CALM_DISPLACEMENT) &&
    v.every((value) => Math.abs(value) < CALM_VELOCITY);
  return isCalm ? null : { u, v };
};
