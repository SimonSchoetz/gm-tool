import { describe, expect, it } from 'vitest';
import {
  NAME_SCROLL_DELAY_MS,
  NAME_SCROLL_PX_PER_SECOND,
  NAME_SCROLL_REST_MS,
} from '../../PlayerTrackName.constants';
import { getNameScrollFrame } from '../getNameScrollFrame';

// An overflow that takes two seconds to travel.
const overflow = 2 * NAME_SCROLL_PX_PER_SECOND;
const travelEnd = NAME_SCROLL_DELAY_MS + 2000;
const cycle = travelEnd + NAME_SCROLL_REST_MS;

const offsetAt = (elapsed: number) =>
  getNameScrollFrame(elapsed, overflow).offset;

describe('getNameScrollFrame', () => {
  it('waits, travels to the end and rests there, so the last words can be read', () => {
    expect(offsetAt(NAME_SCROLL_DELAY_MS)).toBe(0);
    expect(offsetAt(NAME_SCROLL_DELAY_MS + 1000)).toBe(overflow / 2);
    expect(offsetAt(travelEnd)).toBe(overflow);
    expect(offsetAt(cycle - 1)).toBe(overflow);
  });

  it('snaps back and waits again on every repeat', () => {
    expect(offsetAt(cycle)).toBe(0);
    expect(offsetAt(cycle + NAME_SCROLL_DELAY_MS)).toBe(0);
    expect(offsetAt(cycle + NAME_SCROLL_DELAY_MS + 1000)).toBe(overflow / 2);
  });

  it('fades only the sides that hide text', () => {
    const fadesAt = (elapsed: number) => {
      const { hasLeftFade, hasRightFade } = getNameScrollFrame(
        elapsed,
        overflow,
      );
      return { hasLeftFade, hasRightFade };
    };

    expect(fadesAt(0)).toEqual({ hasLeftFade: false, hasRightFade: true });
    expect(fadesAt(NAME_SCROLL_DELAY_MS + 1000)).toEqual({
      hasLeftFade: true,
      hasRightFade: true,
    });
    expect(fadesAt(travelEnd)).toEqual({
      hasLeftFade: true,
      hasRightFade: false,
    });
    expect(getNameScrollFrame(0, 0)).toEqual({
      offset: 0,
      hasLeftFade: false,
      hasRightFade: false,
    });
  });
});
