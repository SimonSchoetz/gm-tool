import type { RoundedRect } from './distanceToRoundedRect';

type Params = {
  // Where the cursor crossed the icon's box.
  x: number;
  y: number;
  rect: RoundedRect;
  // 0 to 1.
  strength: number;
  isEntering: boolean;
};

// The skew and shrink of a full-strength crossing. The skew widens the icon's box by a few px, which the shrink offsets in part; the icon is never scaled up.
const SKEW_DEGREES = 14;
const SHRINK = 0.16;
const DURATION_MS = 600;
// The share of the first swing each following one keeps, alternating in direction.
const SWINGS = [1, -0.6, 0.35, -0.15];

// Wobbles the whole icon from the side the cursor crossed, then lets it calm.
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
  // Entering pushes the icon away from the side crossed, leaving pulls it along.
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
