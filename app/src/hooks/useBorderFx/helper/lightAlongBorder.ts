import { LIGHT_SPREAD } from '../useBorderFx.constants';

// `distance` is a border point's distance from the light, `nearest` that of the closest point of the same border.
export const lightAlongBorder = (
  distance: number,
  nearest: number,
  brightness: number,
): number =>
  brightness * Math.exp(-(((distance - nearest) / LIGHT_SPREAD) ** 2));
