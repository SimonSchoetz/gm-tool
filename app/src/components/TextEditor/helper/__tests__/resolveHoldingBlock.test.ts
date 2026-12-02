import { describe, expect, it } from 'vitest';
import { $getRoot } from 'lexical';
import { $isListNode } from '@lexical/list';
import { resolveHoldingBlock } from '../resolveHoldingBlock';
import {
  makeEditor,
  paragraph,
  setRootChildren,
} from '../../plugins/__tests__/support/editorBlockFixtures';
import {
  $textNodeOf,
  list,
  listWithSplitSubItems,
} from '../../plugins/__tests__/support/listFixtures';

describe('resolveHoldingBlock', () => {
  it('reads a node in a nested list item as the list that holds the item, not the list at the root', () => {
    const editor = makeEditor();
    setRootChildren(editor, () => [listWithSplitSubItems()]);

    editor.read('latest', () => {
      const block = resolveHoldingBlock($textNodeOf('a2'));
      expect($isListNode(block) && block.getListType()).toBe('number');
    });
  });

  it('reads a list item itself as the list that holds it', () => {
    const editor = makeEditor();
    setRootChildren(editor, () => [list('check', [{ text: 'a' }])]);

    editor.read('latest', () => {
      const item = $textNodeOf('a').getParentOrThrow();
      expect(resolveHoldingBlock(item).is($getRoot().getFirstChild())).toBe(
        true,
      );
    });
  });

  it('reads a node outside every list as its top-level block', () => {
    const editor = makeEditor();
    setRootChildren(editor, () => [paragraph('p')]);

    editor.read('latest', () => {
      const block = resolveHoldingBlock($textNodeOf('p'));
      expect(block.is($getRoot().getFirstChild())).toBe(true);
    });
  });
});
