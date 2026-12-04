import { describe, expect, it } from 'vitest';
import {
  RIPPLE_DAMPING,
  RIPPLE_RESTORING,
  RIPPLE_SPEED,
  SAMPLE_SPACING,
} from '../../useBorderFx.constants';
import { splashWave } from '../splashWave';
import { stepWave, type Wave } from '../stepWave';

const COUNT = 200;

const splashed = splashWave({
  wave: null,
  count: COUNT,
  index: 0,
  isEntering: true,
  speed: 5,
});

const run = (seconds: number) => {
  let wave: Wave | null = splashed;
  for (let time = 0; wave && time < seconds; time += 1 / 60) {
    wave = stepWave(wave, 1 / 60);
  }
  return wave;
};

// The farthest sample, on one half of the ring, that the wave has moved noticeably.
const reach = ({ u }: Wave) =>
  Math.max(
    ...u
      .slice(0, COUNT / 2)
      .map((value, index) => (Math.abs(value) > 0.2 ? index : 0)),
  );

describe('stepWave', () => {
  it('runs from the crossing point in both directions at the ripple speed', () => {
    const early = run(0.2);
    const later = run(0.6);
    if (!early || !later) throw new Error('the wave calmed too early');

    const travelled = (reach(later) - reach(early)) * SAMPLE_SPACING;
    expect(travelled).toBeGreaterThan(RIPPLE_SPEED * 0.4 * 0.6);
    expect(travelled).toBeLessThan(RIPPLE_SPEED * 0.4 * 1.6);
    expect(later.u[10]).toBeCloseTo(later.u[COUNT - 10]);
  });

  it('weakens as it runs and ends at rest', () => {
    const later = run(1);
    if (!later) throw new Error('the wave calmed too early');

    expect(Math.max(...later.u.map(Math.abs))).toBeLessThan(
      Math.max(...splashed.u.map(Math.abs)) / 3,
    );
    expect(run(6)).toBeNull();
  });

  it('stays bounded over many long frames', () => {
    let wave: Wave | null = splashed;
    for (let frame = 0; wave && frame < 60; frame++) {
      wave = stepWave(wave, 0.033);
    }

    expect(Math.max(...(wave?.u ?? [0]).map(Math.abs))).toBeLessThan(5);
  });

  it('swings a ring displaced all round back to rest at the damped rate, in real time', () => {
    const decay = RIPPLE_DAMPING / 2;
    const frequency = Math.sqrt(RIPPLE_RESTORING ** 2 - decay ** 2);
    const seconds = 0.2;
    let wave: Wave | null = { u: [4, 4, 4, 4], v: [0, 0, 0, 0] };

    for (let frame = 0; wave && frame < 200; frame++) {
      wave = stepWave(wave, seconds / 200);
    }

    expect(wave?.u[0]).toBeCloseTo(
      4 *
        Math.exp(-decay * seconds) *
        (Math.cos(frequency * seconds) +
          (decay / frequency) * Math.sin(frequency * seconds)),
      1,
    );
  });

  it.each([
    ['moves through its resting shape', 0, 5],
    ['is still displaced and barely moving', 1, 0],
  ])('keeps a ring going while it %s', (_, displaced, speed) => {
    const wave = {
      u: [displaced, displaced, displaced, displaced],
      v: [speed, speed, speed, speed],
    };

    expect(stepWave(wave, 0.001)).not.toBeNull();
  });

  it.each([
    ['one sample is still displaced', [0.5, 0, 0, 0, 0, 0, 0, 0], 0],
    ['one sample is still moving', [0, 0, 0, 0, 0, 0, 0, 0], 5],
  ])('keeps the whole ring going while %s', (_, u, speed) => {
    const v = u.map((_, index) => (index === 0 ? speed : 0));

    expect(stepWave({ u, v }, 0.000001)).not.toBeNull();
  });

  it('leaves the given wave untouched', () => {
    const before = [...splashed.u];

    stepWave(splashed, 1 / 60);

    expect(splashed.u).toEqual(before);
  });
});
