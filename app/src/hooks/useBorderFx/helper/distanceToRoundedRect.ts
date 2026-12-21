export type Radii = {
  topLeft: number;
  topRight: number;
  bottomRight: number;
  bottomLeft: number;
};

export type RoundedRect = {
  left: number;
  top: number;
  width: number;
  height: number;
  radii: Radii;
};

export const distanceToRoundedRect = (
  x: number,
  y: number,
  { left, top, width, height, radii }: RoundedRect,
): number => {
  const dx = x - left - width / 2;
  const dy = y - top - height / 2;
  const radius =
    dy < 0
      ? dx < 0
        ? radii.topLeft
        : radii.topRight
      : dx < 0
        ? radii.bottomLeft
        : radii.bottomRight;
  const qx = Math.abs(dx) - (width / 2 - radius);
  const qy = Math.abs(dy) - (height / 2 - radius);
  return (
    Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) +
    Math.min(Math.max(qx, qy), 0) -
    radius
  );
};
