import { describe, expect, it } from 'vitest';
import { formatTrackLength } from '../formatTrackLength';

describe('formatTrackLength', () => {
  it('shows m:ss under an hour, flooring the seconds', () => {
    expect(formatTrackLength(0)).toBe('0:00');
    expect(formatTrackLength(3999)).toBe('0:03');
    expect(formatTrackLength(65_000)).toBe('1:05');
    expect(formatTrackLength(3_599_999)).toBe('59:59');
  });

  it('shows h:mm:ss from one hour', () => {
    expect(formatTrackLength(3_600_000)).toBe('1:00:00');
    expect(formatTrackLength(3_725_000)).toBe('1:02:05');
  });

  it('shows "–:––" for a length that could not be read', () => {
    expect(formatTrackLength(null)).toBe('–:––');
  });
});
