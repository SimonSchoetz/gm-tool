import { describe, expect, it } from 'vitest';
import { getStartSentence } from '../getStartSentence';

describe('getStartSentence', () => {
  it('names the first track a start at full volume begins with', () => {
    expect(getStartSentence('first', 'full', 'Combat', 'Boss Drums')).toBe(
      'The old music drops away in half a second and Combat starts with “Boss Drums”, at full volume at once.',
    );
  });

  it('says a resumed playlist continues and fades in', () => {
    expect(getStartSentence('resume', 'crossfade', 'Calm', 'Forest')).toBe(
      'The old music fades out over 3 seconds. After the first second Calm continues where it stopped and fades in.',
    );
  });

  it('speaks of the first track of a playlist that has none yet', () => {
    expect(getStartSentence('first', 'crossfade', 'Calm', null)).toContain(
      'starts with “its first track”',
    );
  });
});
