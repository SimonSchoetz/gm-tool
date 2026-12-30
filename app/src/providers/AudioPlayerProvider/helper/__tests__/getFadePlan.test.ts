// @vitest-environment node
import { describe, expect, it } from 'vitest';
import { getFadePlan } from '../getFadePlan';

describe('getFadePlan', () => {
  it('fades what plays out over 3 s and the new track in over 2 s, 1 s later, for a cross-fade start over sound', () => {
    expect(getFadePlan('crossfade', true)).toEqual({
      outMs: 3000,
      delayMs: 1000,
      inMs: 2000,
    });
  });

  it('fades in at once for a cross-fade start out of silence', () => {
    expect(getFadePlan('crossfade', false)).toEqual({
      outMs: 0,
      delayMs: 0,
      inMs: 2000,
    });
  });

  it.each(['press', 'full'] as const)(
    'starts at once at full volume for %s, with the old sound gone in half a second',
    (transition) => {
      expect(getFadePlan(transition, true)).toEqual({
        outMs: 500,
        delayMs: 0,
        inMs: 0,
      });
    },
  );

  it.each([
    [2.4, { outMs: 2400, delayMs: 800, inMs: 1600 }],
    [8, { outMs: 3000, delayMs: 1000, inMs: 2000 }],
  ])(
    'fits the cross-fade at a track’s end into the %s s left, at most 3 s',
    (secondsLeft, plan) => {
      expect(getFadePlan({ secondsLeft }, true)).toEqual(plan);
    },
  );
});
