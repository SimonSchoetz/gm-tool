import { describe, expect, it } from 'vitest';
import { getTimelineView } from '../getTimelineView';

describe('getTimelineView', () => {
  it('shows no times and no usable line with nothing loaded', () => {
    expect(getTimelineView(null, 30, 100, 100_000)).toMatchObject({
      playedText: '–:––',
      durationText: '–:––',
      duration: null,
      value: 0,
      progress: 0,
    });
  });

  it('takes the length the player knows over the stored one, and the stored one until then', () => {
    expect(getTimelineView('a', 30, 120, 90_000)).toMatchObject({
      durationText: '2:00',
      progress: 0.25,
      valueText: '0:30 of 2:00',
    });
    expect(getTimelineView('a', 30, null, 90_000).durationText).toBe('1:30');
  });

  it('keeps the played time but offers no line while no length is known', () => {
    expect(getTimelineView('a', 3, null, null)).toMatchObject({
      playedText: '0:03',
      durationText: '–:––',
      duration: null,
      progress: 0,
    });
  });

  it('keeps the thumb on the line when the position passes a shorter stored length, and fills nothing of a track of no length', () => {
    expect(getTimelineView('a', 12, null, 10_000)).toMatchObject({
      value: 10,
      progress: 1,
    });
    expect(getTimelineView('a', 0, null, 0).progress).toBe(0);
  });
});
