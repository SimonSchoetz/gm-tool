import { describe, expect, it } from 'vitest';
import { buildAudioTrack } from '@/__tests__/support/buildAudioTrack';
import { getFocusAfterRemoval } from '../getFocusAfterRemoval';

const shown = ['a', 'b', 'c'].map((id) => buildAudioTrack({ id }));

describe('getFocusAfterRemoval', () => {
  it("takes the next row, then the previous one, then the caller's fallback", () => {
    expect(getFocusAfterRemoval(shown, 'b')).toEqual({
      kind: 'row',
      trackId: 'c',
    });
    expect(getFocusAfterRemoval(shown, 'c')).toEqual({
      kind: 'row',
      trackId: 'b',
    });
    expect(getFocusAfterRemoval(shown.slice(0, 1), 'a')).toEqual({
      kind: 'fallback',
    });
  });
});
