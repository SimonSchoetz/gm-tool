import { describe, expect, it } from 'vitest';
import {
  $createRangeSelection,
  $getSelection,
  $isRangeSelection,
  $setSelection,
} from 'lexical';
import { $createListItemNode, $createListNode } from '@lexical/list';
import { getSelectedListItems } from '../getSelectedListItems';
import {
  makeEditor,
  paragraph,
  setRootChildren,
} from '../../plugins/__tests__/support/editorBlockFixtures';
import {
  $selectTexts,
  list,
  listWithSplitSubItems,
} from '../../plugins/__tests__/support/listFixtures';

// The texts of the items the selection `select` makes covers, or null where it covers more than list items.
const coveredBy = (
  editor: ReturnType<typeof makeEditor>,
  select: () => void,
): string[] | null => {
  let texts: string[] | null = null;
  editor.update(
    () => {
      select();
      const selection = $getSelection();
      if (!$isRangeSelection(selection)) throw new Error('no range');
      texts =
        getSelectedListItems(selection)?.map((item) => item.getTextContent()) ??
        null;
    },
    { discrete: true },
  );
  return texts;
};

describe('getSelectedListItems', () => {
  it('returns the item at a caret', () => {
    const editor = makeEditor();
    setRootChildren(editor, () => [
      list('bullet', [{ text: 'a' }, { text: 'b' }]),
    ]);

    expect(
      coveredBy(editor, () => {
        $selectTexts('b');
      }),
    ).toEqual(['b']);
  });

  it('returns the items of a selection across nested lists, without the wrappers and lists it passes through', () => {
    const editor = makeEditor();
    setRootChildren(editor, () => [listWithSplitSubItems()]);

    expect(
      coveredBy(editor, () => {
        $selectTexts('a', 'b');
      }),
    ).toEqual(['a', 'a1', 'a2', 'b']);
  });

  it('returns null for a selection that also covers a block outside every list', () => {
    const editor = makeEditor();
    setRootChildren(editor, () => [
      paragraph('p'),
      list('bullet', [{ text: 'a' }]),
    ]);

    expect(
      coveredBy(editor, () => {
        $selectTexts('p', 'a');
      }),
    ).toBeNull();
  });

  it('returns the empty item a caret stands in', () => {
    const editor = makeEditor();
    let key = '';
    setRootChildren(editor, () => {
      const item = $createListItemNode();
      key = item.getKey();
      return [$createListNode('bullet').append(item)];
    });

    expect(
      coveredBy(editor, () => {
        const selection = $createRangeSelection();
        selection.anchor.set(key, 0, 'element');
        selection.focus.set(key, 0, 'element');
        $setSelection(selection);
      }),
    ).toEqual(['']);
  });
});
