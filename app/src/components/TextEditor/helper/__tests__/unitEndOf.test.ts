import { describe, expect, it } from 'vitest';
import { $getRoot, type LexicalNode } from 'lexical';
import { $isListNode } from '@lexical/list';
import { unitEndOf } from '../unitEndOf';
import {
  makeEditor,
  setRootChildren,
} from '../../plugins/__tests__/support/editorBlockFixtures';
import {
  list,
  listWithSplitSubItems,
} from '../../plugins/__tests__/support/listFixtures';

// The index, among its list's children, of the node that ends the unit of the first child.
const endIndexOfFirstUnit = (build: () => LexicalNode): number => {
  const editor = makeEditor();
  setRootChildren(editor, () => [build()]);
  return editor.read('latest', () => {
    const root = $getRoot().getFirstChildOrThrow();
    if (!$isListNode(root)) throw new Error('not a list');
    return unitEndOf(root.getChildren()[0]).getIndexWithinParent();
  });
};

describe('unitEndOf', () => {
  it('ends a unit without sub-items on the item itself', () => {
    expect(
      endIndexOfFirstUnit(() => list('bullet', [{ text: 'a' }, { text: 'b' }])),
    ).toBe(0);
  });

  it('ends a unit with sub-items on the wrapper after the item', () => {
    expect(
      endIndexOfFirstUnit(() =>
        list('bullet', [
          { text: 'a', children: [{ text: 'a1' }] },
          { text: 'b' },
        ]),
      ),
    ).toBe(1);
  });

  it('ends a unit with split sub-items on the last of the wrappers', () => {
    expect(endIndexOfFirstUnit(listWithSplitSubItems)).toBe(2);
  });
});
