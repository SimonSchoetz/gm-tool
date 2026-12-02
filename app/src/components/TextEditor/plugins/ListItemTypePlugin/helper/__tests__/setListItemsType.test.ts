import { describe, expect, it } from 'vitest';
import { $getSelection, $isRangeSelection } from 'lexical';
import { $setListItemsType } from '../setListItemsType';
import {
  makeEditor,
  setRootChildren,
} from '../../../__tests__/support/editorBlockFixtures';
import {
  $itemOf,
  $selectTexts,
  $textNodeOf,
  list,
  listOutlineOfRoot,
} from '../../../__tests__/support/listFixtures';

describe('$setListItemsType', () => {
  it('changes only the given items, which become one list between the others', () => {
    const editor = makeEditor();
    setRootChildren(editor, () => [
      list(
        'bullet',
        ['a', 'b', 'c', 'd'].map((text) => ({ text })),
      ),
    ]);

    editor.update(
      () => {
        $setListItemsType(['b', 'c'].map($itemOf), 'number');
      },
      { discrete: true },
    );

    expect(listOutlineOfRoot(editor)).toEqual([
      'bullet(a)',
      'number(b,c)',
      'bullet(d)',
    ]);
  });

  it('keeps the selection on the text of the changed item', () => {
    const editor = makeEditor();
    setRootChildren(editor, () => [
      list('bullet', [{ text: 'a' }, { text: 'b' }]),
    ]);
    let isOnItsText = false;

    editor.update(
      () => {
        $selectTexts('b');
        $setListItemsType([$itemOf('b')], 'number');
        const selection = $getSelection();
        isOnItsText =
          $isRangeSelection(selection) &&
          selection.anchor.getNode().is($textNodeOf('b'));
      },
      { discrete: true },
    );

    expect(isOnItsText).toBe(true);
  });
});
