import { describe, expect, it } from 'vitest';
import { $getNodeByKey } from 'lexical';
import { $isListItemNode } from '@lexical/list';
import { unitItems } from '../unitItems';
import { keyOf, makeEditor } from './support/editorFixtures';
import { list } from '../../../__tests__/support/listFixtures';

describe('unitItems', () => {
  it('returns the item and its sub-items themselves in document order, each deeper than the start depth by its level below the item', () => {
    const editor = makeEditor(() => [
      list('bullet', [
        {
          text: 'a',
          children: [
            { text: 'a1', children: [{ text: 'a1i' }] },
            { text: 'a2' },
          ],
        },
        { text: 'b' },
      ]),
    ]);
    const key = keyOf(editor, 'a');

    editor.read('latest', () => {
      const item = $getNodeByKey(key);
      if (!$isListItemNode(item)) throw new Error('not a list item');

      const unit = unitItems(item, 2);

      expect(
        unit.map((member) => [
          member.item.getTextContent(),
          member.relativeDepth,
        ]),
      ).toEqual([
        ['a', 2],
        ['a1', 3],
        ['a1i', 4],
        ['a2', 3],
      ]);
      expect(unit[0].item.is(item)).toBe(true);
    });
  });
});
