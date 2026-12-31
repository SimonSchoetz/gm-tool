import { describe, expect, it } from 'vitest';
import { getPlayingOrder } from '../getPlayingOrder';

describe('getPlayingOrder', () => {
  it('is the tracks of the playlist while the loaded one is among them', () => {
    expect(getPlayingOrder(['c', 'a'], ['a', 'c'], 'a')).toEqual(['c', 'a']);
  });

  it('keeps a removed loaded track before the next one that is still there', () => {
    expect(getPlayingOrder(['c', 'a'], ['a', 'b', 'x', 'c'], 'b')).toEqual([
      'b',
      'c',
      'a',
    ]);
  });

  it('keeps a removed loaded track at the end when nothing followed it', () => {
    expect(getPlayingOrder(['a', 'b'], ['a', 'b', 'c'], 'c')).toEqual([
      'a',
      'b',
      'c',
    ]);
  });
});
