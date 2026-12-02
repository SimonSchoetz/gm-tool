import { describe, expect, it } from 'vitest';
import { $getNodeByKey, $isParagraphNode } from 'lexical';
import { $isListItemNode } from '@lexical/list';
import type { DropPlacement } from '../../types/blockRow.type';
import { isAlreadyThere } from '../isAlreadyThere';
import { keyOf, makeEditor } from './support/editorFixtures';
import { paragraph } from '../../../__tests__/support/editorBlockFixtures';
import { list } from '../../../__tests__/support/listFixtures';

const document = () =>
  makeEditor(() => [
    list('bullet', [
      { text: 'a', children: [{ text: 'a1' }] },
      { text: 'b' },
      { text: 'c' },
    ]),
    paragraph('p'),
  ]);

const check = (
  dragged: string,
  target: string,
  placement: DropPlacement,
  depth: number,
): boolean => {
  const editor = document();
  const draggedKey = keyOf(editor, dragged);
  const targetKey = keyOf(editor, target);
  return editor.read('latest', () => {
    const draggedNode = $getNodeByKey(draggedKey);
    const targetNode = $getNodeByKey(targetKey);
    if (
      !($isListItemNode(draggedNode) || $isParagraphNode(draggedNode)) ||
      !$isListItemNode(targetNode)
    ) {
      throw new Error('not a movable unit');
    }
    return isAlreadyThere(draggedNode, targetNode, placement, depth);
  });
};

describe('isAlreadyThere', () => {
  it.each([
    ['before the item it stands directly before', 'b', 'c', 'before', 0, true],
    ['before an item it does not stand before', 'c', 'b', 'before', 0, false],
    ['after the unit it stands directly after', 'b', 'a', 'after', 0, true],
    ['after an item it does not stand after', 'c', 'a', 'after', 0, false],
    ['one level below the item it stands after', 'b', 'a', 'after', 1, false],
    ['as a paragraph, in a list', 'p', 'c', 'after', 0, false],
  ] as const)(
    'says whether the unit stands %s',
    (_case, dragged, target, placement, depth, expected) => {
      expect(check(dragged, target, placement, depth)).toBe(expected);
    },
  );
});
