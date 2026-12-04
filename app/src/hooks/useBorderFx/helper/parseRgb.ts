export type Rgb = [number, number, number];

export const parseRgb = (color: string): Rgb => {
  const [red = 0, green = 0, blue = 0] = (color.match(/[\d.]+/g) ?? []).map(
    Number,
  );
  return [red, green, blue];
};
