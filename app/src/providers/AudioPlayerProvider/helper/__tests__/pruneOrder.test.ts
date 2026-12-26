import { describe, expect, it } from 'vitest';
import { pruneOrder } from '../pruneOrder';

describe('pruneOrder', () => {
  it('drops removed ids from history and round and keeps the cursor on the same track', () => {
    const order = {
      history: ['a', 'b', 'c', 'd'],
      cursor: 2,
      round: ['a', 'b', 'c', 'd'],
    };

    expect(pruneOrder(order, ['b', 'c', 'd'])).toEqual({
      history: ['b', 'c', 'd'],
      cursor: 1,
      round: ['b', 'c', 'd'],
    });
  });
});
