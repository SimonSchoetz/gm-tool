import type { RoundedRect } from './distanceToRoundedRect';
import { findCrossing, type PointerMove } from './findCrossing';
import { nearestSample } from './nearestSample';
import { sampleRing } from './sampleRing';
import { splashWave } from './splashWave';
import { stepWave, type Wave } from './stepWave';

type Params = {
  wave: Wave | null;
  rect: RoundedRect;
  // The cursor's moves since the previous frame.
  moves: PointerMove[];
  seconds: number;
};

// One frame of one element's ripple: every move through its border splashes the ring there, and the wave runs on; `null` while the ring is at rest.
export const advanceWave = ({
  wave,
  rect,
  moves,
  seconds,
}: Params): Wave | null => {
  const crossings = moves
    .map((move) => findCrossing(move, rect))
    .filter((crossing) => crossing !== null);
  if (!wave && crossings.length === 0) return null;

  const samples = sampleRing(rect.width, rect.height, rect.radius);
  // A ring of another length belongs to the size the element had before.
  const running = wave?.u.length === samples.length ? wave : null;
  const splashed = crossings.reduce<Wave | null>(
    (current, { x, y, isEntering, speed }) =>
      splashWave({
        wave: current,
        count: samples.length,
        index: nearestSample(samples, x - rect.left, y - rect.top),
        isEntering,
        speed,
      }),
    running,
  );

  return splashed && stepWave(splashed, seconds);
};
