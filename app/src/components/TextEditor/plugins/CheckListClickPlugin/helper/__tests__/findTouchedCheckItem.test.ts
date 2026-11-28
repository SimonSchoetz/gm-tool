import { describe, expect, it } from 'vitest';
import { LEXICAL_TOUCH_CLICK_AREA_PADDING } from '../../CheckListClickPlugin.constants';
import { findTouchedCheckItem } from '../findTouchedCheckItem';
import { listItemAt } from './support/listItemDom';

const EDGES = { left: 100, right: 400 };

// The touches just inside and exactly on the two ends of the window around `edge`.
const windowAround = (edge: number) => ({
  inside: [
    edge - LEXICAL_TOUCH_CLICK_AREA_PADDING + 1,
    edge + LEXICAL_TOUCH_CLICK_AREA_PADDING - 1,
  ],
  ends: [
    edge - LEXICAL_TOUCH_CLICK_AREA_PADDING,
    edge + LEXICAL_TOUCH_CLICK_AREA_PADDING,
  ],
});

describe('findTouchedCheckItem', () => {
  it("takes a touch inside the window around the item's left edge, its two ends excluded", () => {
    const item = listItemAt('check', EDGES);
    const { inside, ends } = windowAround(EDGES.left);

    expect(inside.map((x) => findTouchedCheckItem(item, x))).toEqual([
      item,
      item,
    ]);
    expect(ends.map((x) => findTouchedCheckItem(item, x))).toEqual([
      null,
      null,
    ]);
  });

  it('takes the window around the right edge of a right-to-left item instead', () => {
    const item = listItemAt('check', EDGES);
    item.dir = 'rtl';
    const { inside, ends } = windowAround(EDGES.right);

    expect(inside.map((x) => findTouchedCheckItem(item, x))).toEqual([
      item,
      item,
    ]);
    expect(ends.map((x) => findTouchedCheckItem(item, x))).toEqual([
      null,
      null,
    ]);
    expect(findTouchedCheckItem(item, EDGES.left)).toBeNull();
  });

  it('rejects a touch at the edge of an item that draws no checkbox', () => {
    expect(
      findTouchedCheckItem(listItemAt('bullet', EDGES), EDGES.left),
    ).toBeNull();
  });
});
