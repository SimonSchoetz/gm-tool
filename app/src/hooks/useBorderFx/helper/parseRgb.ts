export type Rgb = [number, number, number];

// Reads a colour written as `rgb(r, g, b)`, the form the colour tokens are declared in.
export const parseRgb = (color: string): Rgb => {
  const [red = 0, green = 0, blue = 0] = (color.match(/[\d.]+/g) ?? []).map(
    Number,
  );
  return [red, green, blue];
};
