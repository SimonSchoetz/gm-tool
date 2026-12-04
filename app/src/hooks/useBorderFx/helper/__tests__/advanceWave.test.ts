import { describe, expect, it } from 'vitest';
import { advanceWave } from '../advanceWave';
import { nearestSample } from '../nearestSample';
import { sampleRing } from '../sampleRing';
import { roundedRect } from './support/roundedRect';

const enteringFromTheTop = {
  from: { x: 150, y: 60 },
  to: { x: 150, y: 120 },
  milliseconds: 20,
};
const leavingToTheBottom = {
  from: { x: 250, y: 120 },
  to: { x: 250, y: 200 },
  milliseconds: 20,
};
const stayingOutside = {
  from: { x: 150, y: 20 },
  to: { x: 200, y: 40 },
  milliseconds: 20,
};

const samples = sampleRing(
  roundedRect.width,
  roundedRect.height,
  roundedRect.radius,
);

const advance = (over: Partial<Parameters<typeof advanceWave>[0]>) =>
  advanceWave({
    wave: null,
    rect: roundedRect,
    moves: [],
    seconds: 1 / 600,
    ...over,
  });

const displacementAt = (u: number[], x: number, y: number) =>
  u[nearestSample(samples, x, y)];

describe('advanceWave', () => {
  it('stays at rest while no move goes through the border', () => {
    expect(advance({ moves: [stayingOutside] })).toBeNull();
  });

  it('dents the ring where the cursor crossed it', () => {
    const wave = advance({ moves: [enteringFromTheTop] });

    expect(displacementAt(wave?.u ?? [], 50, 0)).toBeLessThan(-3);
    expect(displacementAt(wave?.u ?? [], 150, 0)).toBeGreaterThan(-1);
  });

  it('splashes once for every crossing of the frame', () => {
    const wave = advance({ moves: [enteringFromTheTop, leavingToTheBottom] });

    expect(displacementAt(wave?.u ?? [], 50, 0)).toBeLessThan(-2);
    expect(displacementAt(wave?.u ?? [], 150, 40)).toBeGreaterThan(2);
  });

  it('runs a wave on without a new crossing', () => {
    const started = advance({ moves: [enteringFromTheTop] });

    const later = advance({ wave: started, seconds: 0.03 });

    expect(later?.u).not.toEqual(started?.u);
    expect(later).not.toBeNull();
  });

  it('drops a wave that belongs to another size of the element', () => {
    const started = advance({ moves: [enteringFromTheTop] });

    expect(
      advance({ wave: started, rect: { ...roundedRect, width: 400 } }),
    ).toBeNull();
  });
});
