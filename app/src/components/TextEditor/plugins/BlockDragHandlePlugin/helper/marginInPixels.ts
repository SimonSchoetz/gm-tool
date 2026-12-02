// A margin that computes to no length, such as `auto`, parses to NaN.
export const marginInPixels = (value: string): number =>
  Number.parseFloat(value) || 0;
