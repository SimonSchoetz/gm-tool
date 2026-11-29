import { describe, expect, it } from 'vitest';
import { listItemAt } from '../listItemDom';

describe('listItemAt', () => {
  it('puts the item in a list marked with its type, in the element Lexical renders it as, reporting the given edges', () => {
    const items = (['bullet', 'number', 'check'] as const).map((listType) =>
      listItemAt(listType, { left: 3, right: 9 }),
    );

    expect(
      items.map((item) => [
        item.parentElement?.tagName,
        (item.parentElement as { __lexicalListType?: string } | null)
          ?.__lexicalListType,
        item.getBoundingClientRect().left,
        item.getBoundingClientRect().right,
      ]),
    ).toEqual([
      ['UL', 'bullet', 3, 9],
      ['OL', 'number', 3, 9],
      ['UL', 'check', 3, 9],
    ]);
  });
});
