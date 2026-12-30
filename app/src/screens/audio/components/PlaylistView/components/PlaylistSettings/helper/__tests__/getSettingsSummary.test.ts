import { describe, expect, it } from 'vitest';
import { getSettingsSummary } from '../getSettingsSummary';

describe('getSettingsSummary', () => {
  it('states both start settings', () => {
    expect(getSettingsSummary('first', 'full')).toBe(
      'Starts with the first track, at full volume',
    );
    expect(getSettingsSummary('resume', 'crossfade')).toBe(
      'Starts where it stopped, with a cross-fade',
    );
  });
});
