import { LIGHT_EPSILON } from '../useBorderFx.constants';

const LIGHT_FADE_SECONDS = 0.15;

// One step of the light's exponential fade, landing on the target once the difference stops showing.
export const easeTowards = (
  value: number,
  target: number,
  seconds: number,
): number => {
  const next =
    value + (target - value) * (1 - Math.exp(-seconds / LIGHT_FADE_SECONDS));
  return Math.abs(target - next) < LIGHT_EPSILON ? target : next;
};
