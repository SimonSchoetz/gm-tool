import { LIGHT_FALLOFF, LIGHT_REACH } from '../useBorderFx.constants';

export const lightBrightness = (distance: number): number =>
  Math.max(0, 1 - Math.max(0, distance) / LIGHT_REACH) ** LIGHT_FALLOFF;
