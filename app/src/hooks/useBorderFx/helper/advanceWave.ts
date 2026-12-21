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

  // A running wave keeps its count: a box that changes size under it, as a tilting frame's does on every pointer move, would otherwise end it.
  const samples = sampleRing(
    rect.width,
    rect.height,
    rect.radii,
    wave?.displacements.length ?? null,
  );
  const splashed = crossings.reduce<Wave | null>(
    (current, { x, y, isEntering, speed }) =>
      splashWave({
        wave: current,
        count: samples.length,
        index: nearestSample(samples, x - rect.left, y - rect.top),
        isEntering,
        speed,
      }),
    wave,
  );

  return splashed && stepWave(splashed, seconds);
};
