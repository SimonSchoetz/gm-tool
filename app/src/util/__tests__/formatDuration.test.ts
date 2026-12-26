import { describe, expect, it } from 'vitest';
import { formatDuration } from '../formatDuration';

describe('formatDuration', () => {
  it('shows m:ss under an hour, flooring the seconds', () => {
    expect(formatDuration(0)).toBe('0:00');
    expect(formatDuration(3999)).toBe('0:03');
    expect(formatDuration(65_000)).toBe('1:05');
    expect(formatDuration(3_599_999)).toBe('59:59');
  });

  it('shows h:mm:ss from one hour', () => {
    expect(formatDuration(3_600_000)).toBe('1:00:00');
    expect(formatDuration(3_725_000)).toBe('1:02:05');
  });

  it('shows "–:––" for a length that could not be read', () => {
    expect(formatDuration(null)).toBe('–:––');
  });
});
