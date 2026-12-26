import { describe, expect, it } from 'vitest';
import { buildAudioTrack } from '@/__tests__/support/buildAudioTrack';
import { getFocusAfterDelete } from '../getFocusAfterDelete';

const shown = ['a', 'b', 'c'].map((id) => buildAudioTrack({ id }));

describe('getFocusAfterDelete', () => {
  it('takes the next row, then the previous one, then the add button', () => {
    expect(getFocusAfterDelete(shown, 'b')).toEqual({
      kind: 'trash',
      trackId: 'c',
    });
    expect(getFocusAfterDelete(shown, 'c')).toEqual({
      kind: 'trash',
      trackId: 'b',
    });
    expect(getFocusAfterDelete(shown.slice(0, 1), 'a')).toEqual({
      kind: 'add',
    });
  });
});
