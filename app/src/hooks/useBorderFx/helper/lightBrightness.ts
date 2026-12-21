import { LIGHT_REACH } from '../useBorderFx.constants';

const LIGHT_FALLOFF = 2.4;

export const lightBrightness = (distance: number): number =>
  Math.max(0, 1 - Math.max(0, distance) / LIGHT_REACH) ** LIGHT_FALLOFF;
