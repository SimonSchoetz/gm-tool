import { describe, expect, it } from 'vitest';
import { $getNodeByKey, type LexicalEditor } from 'lexical';
import { wrappersAfter } from '../wrappersAfter';
import { keyOf, makeEditor } from './support/editorFixtures';
import { paragraph } from '../../../__tests__/support/editorBlockFixtures';
import {
  list,
  listWithSplitSubItems,
} from '../../../__tests__/support/listFixtures';

// What each wrapper after the named block holds, by its text.
const wrapperTexts = (editor: LexicalEditor, name: string): string[] =>
  editor.read('latest', () => {
    const node = $getNodeByKey(keyOf(editor, name));
    if (node === null) throw new Error(`${name} is missing`);
    return wrappersAfter(node).map((wrapper) => wrapper.getTextContent());
  });

describe('wrappersAfter', () => {
  it('returns the wrapper that holds an item’s sub-items, and none for an item without one, even when another item follows', () => {
    const editor = makeEditor(() => [
      list('bullet', [
        { text: 'a', children: [{ text: 'a1' }] },
        { text: 'b' },
        { text: 'c' },
      ]),
      paragraph('p'),
    ]);

    expect(wrapperTexts(editor, 'a')).toEqual(['a1']);
    expect(wrapperTexts(editor, 'b')).toEqual([]);
    expect(wrapperTexts(editor, 'c')).toEqual([]);
    expect(wrapperTexts(editor, 'a1')).toEqual([]);
    expect(wrapperTexts(editor, 'p')).toEqual([]);
  });

  it('returns every consecutive wrapper in order and stops at the next item', () => {
    const editor = makeEditor(() => [listWithSplitSubItems()]);

    expect(wrapperTexts(editor, 'a')).toEqual(['a1', 'a2']);
  });
});
