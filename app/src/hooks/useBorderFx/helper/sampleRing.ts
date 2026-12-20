import { SAMPLE_SPACING } from '../useBorderFx.constants';

export type BorderSide = 'top' | 'right' | 'bottom' | 'left';

export type RingSample = {
  x: number;
  y: number;
  nx: number;
  ny: number;
  side: BorderSide;
};

// A corner belongs half to each side it joins, as the browser joins differently coloured borders.
const SIDE_BY_PIECE: ((isFirstHalf: boolean) => BorderSide)[] = [
  () => 'top',
  (isFirstHalf) => (isFirstHalf ? 'top' : 'right'),
  () => 'right',
  (isFirstHalf) => (isFirstHalf ? 'right' : 'bottom'),
  () => 'bottom',
  (isFirstHalf) => (isFirstHalf ? 'bottom' : 'left'),
  () => 'left',
  (isFirstHalf) => (isFirstHalf ? 'left' : 'top'),
];

type Piece = {
  length: number;
  at: (t: number) => [number, number, number, number];
};

export const sampleRing = (
  width: number,
  height: number,
  radius: number,
): RingSample[] => {
  const w = Math.max(0, width - 1);
  const h = Math.max(0, height - 1);
  const r = Math.max(0, Math.min(radius - 0.5, w / 2, h / 2));
  const sx = w - 2 * r;
  const sy = h - 2 * r;
  const arcLength = (Math.PI * r) / 2;

  const corner = (cx: number, cy: number, from: number): Piece => ({
    length: arcLength,
    at: (t) => {
      const angle = from + (t * Math.PI) / 2;
      const nx = Math.cos(angle);
      const ny = Math.sin(angle);
      return [cx + r * nx, cy + r * ny, nx, ny];
    },
  });

  const pieces: Piece[] = [
    { length: sx, at: (t) => [r + t * sx, 0, 0, -1] },
    corner(w - r, r, -Math.PI / 2),
    { length: sy, at: (t) => [w, r + t * sy, 1, 0] },
    corner(w - r, h - r, 0),
    { length: sx, at: (t) => [w - r - t * sx, h, 0, 1] },
    corner(r, h - r, Math.PI / 2),
    { length: sy, at: (t) => [0, h - r - t * sy, -1, 0] },
    corner(r, r, Math.PI),
  ];

  const perimeter = 2 * sx + 2 * sy + 4 * arcLength;
  const count = Math.max(8, Math.round(perimeter / SAMPLE_SPACING));

  return Array.from({ length: count }, (_, index) => {
    const position = (index / count) * perimeter;
    let along = position;
    let piece = 0;
    while (piece < pieces.length - 1 && along >= pieces[piece].length) {
      along -= pieces[piece].length;
      piece++;
    }
    const { length, at } = pieces[piece];
    const progress = length > 0 ? along / length : 0;
    const [x, y, nx, ny] = at(progress);
    const isFirstHalf = progress < 0.5;

    return {
      x: x + 0.5,
      y: y + 0.5,
      nx,
      ny,
      side: SIDE_BY_PIECE[piece](isFirstHalf),
    };
  });
};
