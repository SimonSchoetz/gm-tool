import type { RoundedRect } from './distanceToRoundedRect';

type Params = {
  x: number;
  y: number;
  rect: RoundedRect;
  strength: number;
  isEntering: boolean;
};

const SKEW_DEGREES = 14;
const SHRINK = 0.16;
const DURATION_MS = 600;
const SWINGS = [1, -0.6, 0.35, -0.15];

export const rippleIcon = (
  element: HTMLElement,
  { x, y, rect, strength, isEntering }: Params,
): void => {
  const sides = [
    { origin: 'left center', distance: x - rect.left, axis: 'Y', turn: 1 },
    {
      origin: 'right center',
      distance: rect.left + rect.width - x,
      axis: 'Y',
      turn: -1,
    },
    { origin: 'center top', distance: y - rect.top, axis: 'X', turn: 1 },
    {
      origin: 'center bottom',
      distance: rect.top + rect.height - y,
      axis: 'X',
      turn: -1,
    },
  ];
  const side = sides.reduce((nearest, candidate) =>
    candidate.distance < nearest.distance ? candidate : nearest,
  );
  const direction = side.turn * (isEntering ? 1 : -1);

  const swings = SWINGS.map((share) => ({
    transform: `skew${side.axis}(${(share * direction * SKEW_DEGREES * strength).toFixed(2)}deg) scale(${(1 - Math.abs(share) * SHRINK * strength).toFixed(3)})`,
    transformOrigin: side.origin,
  }));
  const rest = { transform: 'none', transformOrigin: side.origin };

  element.animate([rest, ...swings, rest], {
    duration: DURATION_MS,
    easing: 'ease-out',
  });
};
