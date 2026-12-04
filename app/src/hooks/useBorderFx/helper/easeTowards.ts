import { LIGHT_EPSILON } from '../useBorderFx.constants';

const LIGHT_FADE_SECONDS = 0.15;

export const easeTowards = (
  value: number,
  target: number,
  seconds: number,
): number => {
  const next =
    value + (target - value) * (1 - Math.exp(-seconds / LIGHT_FADE_SECONDS));
  return Math.abs(target - next) < LIGHT_EPSILON ? target : next;
};
