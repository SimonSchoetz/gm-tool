import { describe, expect, it } from 'vitest';
import { getPreviousInOrder } from '../getPreviousInOrder';

const IDS = ['a', 'b', 'c'];

describe('getPreviousInOrder', () => {
  it('steps back through the library without shuffle, and not past the first', () => {
    expect(getPreviousInOrder(IDS, 'c', null).id).toBe('b');
    expect(getPreviousInOrder(IDS, 'a', null).id).toBeNull();
  });

  it('steps back through what was played under shuffle, and not past its start', () => {
    const order = { history: ['c', 'a', 'b'], cursor: 2, round: [] };

    expect(getPreviousInOrder(IDS, 'b', order)).toEqual({
      id: 'a',
      order: { ...order, cursor: 1 },
    });
    expect(getPreviousInOrder(IDS, 'c', { ...order, cursor: 0 }).id).toBeNull();
  });
});
