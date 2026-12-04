import type { RoundedRect } from './distanceToRoundedRect';
import { findCrossings, type PointerMove } from './findCrossings';
import { nearestSample } from './nearestSample';
import { sampleRing } from './sampleRing';
import { splashWave } from './splashWave';
import { stepWave, type Wave } from './stepWave';

type Params = {
  wave: Wave | null;
  rect: RoundedRect;
  moves: PointerMove[];
  seconds: number;
};

export const advanceWave = ({
  wave,
  rect,
  moves,
  seconds,
}: Params): Wave | null => {
  const crossings = moves.flatMap((move) => findCrossings(move, rect));
  if (!wave && crossings.length === 0) return null;

  const samples = sampleRing(rect.width, rect.height, rect.radius);
  const sameSizeWave =
    wave?.displacements.length === samples.length ? wave : null;
  const splashed = crossings.reduce<Wave | null>(
    (current, { x, y, isEntering, speed }) =>
      splashWave({
        wave: current,
        count: samples.length,
        index: nearestSample(samples, x - rect.left, y - rect.top),
        isEntering,
        speed,
      }),
    sameSizeWave,
  );

  return splashed && stepWave(splashed, seconds);
};
