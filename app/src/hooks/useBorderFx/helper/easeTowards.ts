import { LIGHT_EPSILON, LIGHT_FADE_SECONDS } from '../useBorderFx.constants';

export const easeTowards = (
  value: number,
  target: number,
  seconds: number,
): number => {
  const next =
    value + (target - value) * (1 - Math.exp(-seconds / LIGHT_FADE_SECONDS));
  return Math.abs(target - next) < LIGHT_EPSILON ? target : next;
};
