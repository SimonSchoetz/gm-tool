const LIGHT_SPREAD = 40;

export const lightAlongBorder = (
  distance: number,
  nearest: number,
  brightness: number,
): number =>
  brightness * Math.exp(-(((distance - nearest) / LIGHT_SPREAD) ** 2));
