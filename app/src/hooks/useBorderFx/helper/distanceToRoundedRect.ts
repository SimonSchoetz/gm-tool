export type RoundedRect = {
  left: number;
  top: number;
  width: number;
  height: number;
  radius: number;
};

// Signed: negative inside the rectangle, 0 on its border.
export const distanceToRoundedRect = (
  x: number,
  y: number,
  { left, top, width, height, radius }: RoundedRect,
): number => {
  const qx = Math.abs(x - left - width / 2) - (width / 2 - radius);
  const qy = Math.abs(y - top - height / 2) - (height / 2 - radius);
  return (
    Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) +
    Math.min(Math.max(qx, qy), 0) -
    radius
  );
};
