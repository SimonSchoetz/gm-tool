import { describe, expect, it } from 'vitest';
import { $getRoot } from 'lexical';
import { $isListNode } from '@lexical/list';
import { isNestingWrapper } from '../isNestingWrapper';
import {
  makeEditor,
  setRootChildren,
} from '../../plugins/__tests__/support/editorBlockFixtures';
import { list } from '../../plugins/__tests__/support/listFixtures';

describe('isNestingWrapper', () => {
  it('accepts a list item holding a sub-list and rejects an item, a list and null', () => {
    const editor = makeEditor();
    setRootChildren(editor, () => [
      list('bullet', [{ text: 'a', children: [{ text: 'a1' }] }]),
    ]);

    editor.read('latest', () => {
      const root = $getRoot().getFirstChildOrThrow();
      if (!$isListNode(root)) throw new Error('not a list');
      const [item, wrapper] = root.getChildren();
      expect(isNestingWrapper(wrapper)).toBe(true);
      expect(isNestingWrapper(item)).toBe(false);
      expect(isNestingWrapper(root)).toBe(false);
      expect(isNestingWrapper(null)).toBe(false);
    });
  });
});
