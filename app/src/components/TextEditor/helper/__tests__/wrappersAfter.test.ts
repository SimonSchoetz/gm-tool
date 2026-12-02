import { describe, expect, it } from 'vitest';
import {
  $getRoot,
  $isElementNode,
  type LexicalEditor,
  type LexicalNode,
} from 'lexical';
import { wrappersAfter } from '../wrappersAfter';
import {
  makeEditor,
  paragraph,
  setRootChildren,
} from '../../plugins/__tests__/support/editorBlockFixtures';
import {
  list,
  listWithSplitSubItems,
} from '../../plugins/__tests__/support/listFixtures';

const editorOf = (build: () => LexicalNode[]): LexicalEditor => {
  const editor = makeEditor();
  setRootChildren(editor, build);
  return editor;
};

// The text each wrapper after a node holds, for the child at `path` (indices from the root's first child down).
const wrapperTexts = (editor: LexicalEditor, ...path: number[]): string[] =>
  editor.read('latest', () => {
    let node: LexicalNode = $getRoot();
    for (const index of path) {
      if (!$isElementNode(node)) throw new Error('not an element');
      node = node.getChildren()[index];
    }
    return wrappersAfter(node).map((wrapper) => wrapper.getTextContent());
  });

describe('wrappersAfter', () => {
  it('returns the wrapper that holds an item’s sub-items, and none for an item without one, even when another item follows', () => {
    const editor = editorOf(() => [
      list('bullet', [
        { text: 'a', children: [{ text: 'a1' }] },
        { text: 'b' },
        { text: 'c' },
      ]),
      paragraph('p'),
    ]);

    // The list's children are a, the wrapper of a1, b and c; a1 is the only item of the wrapper's list.
    expect(wrapperTexts(editor, 0, 0)).toEqual(['a1']);
    expect(wrapperTexts(editor, 0, 2)).toEqual([]);
    expect(wrapperTexts(editor, 0, 3)).toEqual([]);
    expect(wrapperTexts(editor, 0, 1, 0, 0)).toEqual([]);
    expect(wrapperTexts(editor, 1)).toEqual([]);
  });

  it('returns every consecutive wrapper in order and stops at the next item', () => {
    const editor = editorOf(() => [listWithSplitSubItems()]);

    expect(wrapperTexts(editor, 0, 0)).toEqual(['a1', 'a2']);
  });
});
