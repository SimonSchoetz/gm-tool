import { describe, expect, it } from 'vitest';
import { findPressedCheckItem } from '../findPressedCheckItem';
import { listItemAt } from './support/listItemDom';

const EDGES = { left: 100, right: 400 };

describe('findPressedCheckItem', () => {
  it('takes a press left of the item, where its checkbox is drawn', () => {
    const item = listItemAt('check', EDGES);

    expect(findPressedCheckItem(item, EDGES.left - 1)).toBe(item);
  });

  it('rejects a press on the item itself, from its left edge on', () => {
    const item = listItemAt('check', EDGES);

    expect(findPressedCheckItem(item, EDGES.left)).toBeNull();
    expect(findPressedCheckItem(item, EDGES.left + 1)).toBeNull();
  });

  it('takes a press left of a right-to-left item and rejects one right of it, as the box is drawn on the left there too', () => {
    const item = listItemAt('check', EDGES);
    item.dir = 'rtl';

    expect(findPressedCheckItem(item, EDGES.left - 1)).toBe(item);
    expect(findPressedCheckItem(item, EDGES.right + 1)).toBeNull();
  });

  it('rejects a press left of an item that draws no checkbox', () => {
    expect(
      findPressedCheckItem(listItemAt('bullet', EDGES), EDGES.left - 1),
    ).toBeNull();
  });
});
