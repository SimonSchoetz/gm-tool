import { describe, expect, it } from 'vitest';
import { getNameView } from '../getNameView';

describe('getNameView', () => {
  it('says that nothing is loaded', () => {
    expect(getNameView(null, false)).toEqual({
      text: 'No track playing',
      look: 'empty',
      announcement: '',
    });
  });

  it('shows the loaded track by its shown name and announces nothing', () => {
    expect(getNameView({ name: '' }, false)).toEqual({
      text: 'Untitled Track',
      look: null,
      announcement: '',
    });
  });

  it('names a track that cannot be played and announces it', () => {
    expect(getNameView({ name: 'Alpha' }, true)).toEqual({
      text: 'Could not play Alpha',
      look: 'failed',
      announcement: 'Could not play Alpha',
    });
  });
});
