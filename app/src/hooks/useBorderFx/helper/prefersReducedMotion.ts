import { REDUCED_MOTION_QUERY } from '../useBorderFx.constants';

export const prefersReducedMotion = () =>
  window.matchMedia(REDUCED_MOTION_QUERY).matches;
