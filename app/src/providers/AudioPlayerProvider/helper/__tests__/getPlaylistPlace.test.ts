import { describe, expect, it } from 'vitest';
import { getPlaylistPlace } from '../getPlaylistPlace';

describe('getPlaylistPlace', () => {
  it('is the loaded track and second', () => {
    expect(getPlaylistPlace(['a', 'b'], ['a', 'b'], 'b', 7)).toEqual({
      trackId: 'b',
      seconds: 7,
    });
  });

  it('is the start of the follower once the loaded track was removed', () => {
    expect(getPlaylistPlace(['a', 'c'], ['a', 'b', 'c'], 'b', 7)).toEqual({
      trackId: 'c',
      seconds: 0,
    });
  });

  it('is nothing when the removed track was the last one', () => {
    expect(getPlaylistPlace(['a'], ['a', 'b'], 'b', 7)).toBeNull();
  });
});
