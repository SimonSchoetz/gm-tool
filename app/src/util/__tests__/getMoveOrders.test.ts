import { describe, expect, it } from 'vitest';
import { getMoveOrders } from '../getMoveOrders';

const LIST = ['A', 'B', 'C', 'D', 'E'];

describe('getMoveOrders', () => {
  it('moves a single entry to the ends and past its neighbours', () => {
    expect(getMoveOrders(LIST, ['C'], 'C', LIST)).toEqual({
      top: ['C', 'A', 'B', 'D', 'E'],
      up: ['A', 'C', 'B', 'D', 'E'],
      down: ['A', 'B', 'D', 'C', 'E'],
      bottom: ['A', 'B', 'D', 'E', 'C'],
    });
  });

  it('offers no move that would leave the order as it is', () => {
    const atTheEnds = getMoveOrders(LIST, ['A'], 'A', LIST);
    expect([atTheEnds.top, atTheEnds.up]).toEqual([null, null]);
    const atTheBottom = getMoveOrders(LIST, ['E'], 'E', LIST);
    expect([atTheBottom.down, atTheBottom.bottom]).toEqual([null, null]);
  });

  it('moves a scattered block next to the neighbours outside it, not inside it', () => {
    expect(getMoveOrders(LIST, ['B', 'D'], 'D', LIST)).toEqual({
      top: ['B', 'D', 'A', 'C', 'E'],
      up: ['A', 'B', 'D', 'C', 'E'],
      down: ['A', 'C', 'E', 'B', 'D'],
      bottom: ['A', 'C', 'E', 'B', 'D'],
    });
  });

  it('steps over the block members next to the clicked entry', () => {
    expect(getMoveOrders(LIST, ['B', 'C'], 'C', LIST).up).toEqual([
      'B',
      'C',
      'A',
      'D',
      'E',
    ]);
    expect(getMoveOrders(LIST, ['B', 'C'], 'B', LIST).down).toEqual([
      'A',
      'D',
      'B',
      'C',
      'E',
    ]);
  });

  it('gathers a block where the clicked entry stands when no entry lies beyond it', () => {
    expect(getMoveOrders(LIST, ['A', 'E'], 'E', LIST).down).toEqual([
      'B',
      'C',
      'D',
      'A',
      'E',
    ]);
    expect(getMoveOrders(LIST, ['A', 'E'], 'A', LIST).up).toEqual([
      'A',
      'E',
      'B',
      'C',
      'D',
    ]);
  });

  it('counts the shown entries only and leaves hidden ones in their order', () => {
    const shown = ['A', 'C', 'E'];
    const orders = getMoveOrders(LIST, ['C'], 'C', shown);

    expect(orders.up).toEqual(['C', 'A', 'B', 'D', 'E']);
    expect(orders.down).toEqual(['A', 'B', 'D', 'E', 'C']);
    expect(getMoveOrders(LIST, ['A'], 'A', shown).up).toBeNull();
  });

  it('offers no move for a selection that already covers the shown entries side by side', () => {
    expect(getMoveOrders(LIST, LIST, 'C', LIST)).toEqual({
      top: null,
      up: null,
      down: null,
      bottom: null,
    });
  });
});
