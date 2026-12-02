import { describe, expect, it } from 'vitest';
import { $getRoot } from 'lexical';
import { $isListNode } from '@lexical/list';
import { subListOf } from '../subListOf';
import {
  makeEditor,
  paragraph,
  setRootChildren,
} from '../../plugins/__tests__/support/editorBlockFixtures';
import { list } from '../../plugins/__tests__/support/listFixtures';

describe('subListOf', () => {
  it('returns the list a nesting wrapper holds, and null for a real item, a list, a paragraph and null', () => {
    const editor = makeEditor();
    setRootChildren(editor, () => [
      list('bullet', [{ text: 'a', children: [{ text: 'a1' }] }]),
      paragraph('p'),
    ]);

    editor.read('latest', () => {
      const [listNode, paragraphNode] = $getRoot().getChildren();
      if (!$isListNode(listNode)) throw new Error('not a list');
      const [item, wrapper] = listNode.getChildren();
      const sub = subListOf(wrapper);
      expect($isListNode(sub)).toBe(true);
      expect(sub?.getChildrenSize()).toBe(1);
      expect(subListOf(item)).toBeNull();
      expect(subListOf(listNode)).toBeNull();
      expect(subListOf(paragraphNode)).toBeNull();
      expect(subListOf(null)).toBeNull();
    });
  });
});
