import { describe, expect, it } from 'vitest';
import { getNameView } from '../getNameView';

describe('getNameView', () => {
  it('announces nothing while nothing is loaded', () => {
    expect(getNameView(null, false)).toMatchObject({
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
