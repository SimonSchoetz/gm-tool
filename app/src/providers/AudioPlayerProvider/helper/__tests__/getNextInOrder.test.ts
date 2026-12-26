import { afterEach, describe, expect, it, vi } from 'vitest';
import { getNextInOrder } from '../getNextInOrder';

const IDS = ['a', 'b', 'c'];

const shuffle = (history: string[], cursor = history.length - 1) => ({
  history,
  cursor,
  round: history,
});

describe('getNextInOrder', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('follows the library without shuffle, and after the last ends or starts over', () => {
    expect(getNextInOrder(IDS, 'a', null, false).id).toBe('b');
    expect(getNextInOrder(IDS, 'c', null, false).id).toBeNull();
    expect(getNextInOrder(IDS, 'c', null, true).id).toBe('a');
  });

  it('goes forward through the history before drawing anew', () => {
    const order = shuffle(['a', 'c', 'b'], 0);

    expect(getNextInOrder(IDS, 'a', order, false)).toEqual({
      id: 'c',
      order: { ...order, cursor: 1 },
    });
  });

  it('draws only from what the round has not played', () => {
    for (const random of [0, 0.999]) {
      vi.spyOn(Math, 'random').mockReturnValue(random);
      expect(getNextInOrder(IDS, 'a', shuffle(['a']), false).id).toBe(
        random === 0 ? 'b' : 'c',
      );
    }
    vi.spyOn(Math, 'random').mockReturnValue(0);
    expect(getNextInOrder(IDS, 'b', shuffle(['a', 'b']), false)).toEqual({
      id: 'c',
      order: {
        history: ['a', 'b', 'c'],
        cursor: 2,
        round: ['a', 'b', 'c'],
      },
    });
  });

  it('ends when all have played, or starts a round that does not open with the current track', () => {
    const order = shuffle(['b', 'c', 'a']);
    vi.spyOn(Math, 'random').mockReturnValue(0);

    expect(getNextInOrder(IDS, 'a', order, false)).toEqual({
      id: null,
      order,
    });
    expect(getNextInOrder(IDS, 'a', order, true)).toEqual({
      id: 'b',
      order: { history: ['b', 'c', 'a', 'b'], cursor: 3, round: ['b'] },
    });
  });

  it('plays the only track again in a new round', () => {
    expect(getNextInOrder(['a'], 'a', shuffle(['a']), true).id).toBe('a');
  });
});
