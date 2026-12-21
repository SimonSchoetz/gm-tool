import { SAMPLE_SPACING } from '../useBorderFx.constants';
import type { Radii } from './distanceToRoundedRect';
import type { Wave } from './stepWave';

type BorderSide = 'top' | 'right' | 'bottom' | 'left';

export type RingSample = {
  x: number;
  y: number;
  nx: number;
  ny: number;
  side: BorderSide;
};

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
  radii: Radii,
  wave: Wave | null,
): RingSample[] => {
  const w = Math.max(0, width - 1);
  const h = Math.max(0, height - 1);
  const inset = (radius: number) =>
    Math.max(0, Math.min(radius - 0.5, w / 2, h / 2));
  const tl = inset(radii.topLeft);
  const tr = inset(radii.topRight);
  const br = inset(radii.bottomRight);
  const bl = inset(radii.bottomLeft);
  const topLength = Math.max(0, w - tl - tr);
  const rightLength = Math.max(0, h - tr - br);
  const bottomLength = Math.max(0, w - br - bl);
  const leftLength = Math.max(0, h - bl - tl);

  const corner = (cx: number, cy: number, from: number, r: number): Piece => ({
    length: (Math.PI * r) / 2,
    at: (t) => {
      const angle = from + (t * Math.PI) / 2;
      const nx = Math.cos(angle);
      const ny = Math.sin(angle);
      return [cx + r * nx, cy + r * ny, nx, ny];
    },
  });

  const pieces: Piece[] = [
    { length: topLength, at: (t) => [tl + t * topLength, 0, 0, -1] },
    corner(w - tr, tr, -Math.PI / 2, tr),
    { length: rightLength, at: (t) => [w, tr + t * rightLength, 1, 0] },
    corner(w - br, h - br, 0, br),
    { length: bottomLength, at: (t) => [w - br - t * bottomLength, h, 0, 1] },
    corner(bl, h - bl, Math.PI / 2, bl),
    { length: leftLength, at: (t) => [0, h - bl - t * leftLength, -1, 0] },
    corner(tl, tl, Math.PI, tl),
  ];

  const perimeter = pieces.reduce((sum, { length }) => sum + length, 0);
  // Not the box's own count: a tilting frame changes size on every pointer move, and a running wave has to survive that.
  const count =
    wave?.displacements.length ??
    Math.max(8, Math.round(perimeter / SAMPLE_SPACING));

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
