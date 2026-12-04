import { describe, expect, it } from 'vitest';
import {
  RIPPLE_EXIT_SHARE,
  RIPPLE_FULL_SPEED,
  RIPPLE_PEAK,
  RIPPLE_SLOW_SHARE,
} from '../../useBorderFx.constants';
import { splashWave } from '../splashWave';

const splash = (over: Partial<Parameters<typeof splashWave>[0]>) =>
  splashWave({
    wave: null,
    count: 100,
    index: 2,
    isEntering: true,
    speed: RIPPLE_FULL_SPEED,
    ...over,
  });

describe('splashWave', () => {
  it('dents inward where the cursor entered, strongest at that point', () => {
    const { u } = splash({});

    expect(u[2]).toBeCloseTo(-RIPPLE_PEAK);
    expect(Math.min(...u)).toBe(u[2]);
  });

  it('spreads equally to both sides, round the start of the ring', () => {
    const { u } = splash({});

    expect(u[99]).toBeCloseTo(u[5]);
    expect(Math.abs(u[99])).toBeGreaterThan(Math.abs(u[90]));
  });

  it('bulges outward, a little weaker, where the cursor left', () => {
    expect(splash({ isEntering: false }).u[2]).toBeCloseTo(
      RIPPLE_PEAK * RIPPLE_EXIT_SHARE,
    );
  });

  it('is stronger for a faster cursor, between the slow share and full strength', () => {
    const at = (speed: number) => -splash({ speed }).u[2];

    expect(at(0)).toBeCloseTo(RIPPLE_PEAK * RIPPLE_SLOW_SHARE);
    expect(at(RIPPLE_FULL_SPEED / 2)).toBeCloseTo(RIPPLE_PEAK / 2);
    expect(at(RIPPLE_FULL_SPEED * 5)).toBeCloseTo(RIPPLE_PEAK);
  });

  it('adds to a wave that is still running instead of replacing it', () => {
    const running = { u: splash({}).u, v: splash({}).u.map(() => 7) };

    const { u, v } = splash({ wave: running });

    expect(u[2]).toBeCloseTo(-2 * RIPPLE_PEAK);
    expect(v[2]).toBe(7);
  });
});
