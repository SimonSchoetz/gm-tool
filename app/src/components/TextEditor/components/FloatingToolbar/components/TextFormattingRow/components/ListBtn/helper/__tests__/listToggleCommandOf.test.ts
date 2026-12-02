import { describe, expect, it } from 'vitest';
import {
  $getSelection,
  $isRangeSelection,
  type LexicalCommand,
  type LexicalNode,
} from 'lexical';
import { REMOVE_LIST_COMMAND, type ListType } from '@lexical/list';
import { listToggleCommandOf } from '../listToggleCommandOf';
import { listCommandOf } from '../../../../../../../../helper/listCommandOf';
import {
  makeEditor,
  paragraph,
  setRootChildren,
} from '../../../../../../../../plugins/__tests__/support/editorBlockFixtures';
import {
  $selectTexts,
  list,
} from '../../../../../../../../plugins/__tests__/support/listFixtures';

const commandFor = (
  blocks: () => LexicalNode[],
  listType: ListType,
  from: string,
  to?: string,
): LexicalCommand<void> | null => {
  const editor = makeEditor();
  setRootChildren(editor, blocks);
  let command: LexicalCommand<void> | null = null;
  editor.update(
    () => {
      $selectTexts(from, to);
      const selection = $getSelection();
      if (!$isRangeSelection(selection)) throw new Error('no range');
      command = listToggleCommandOf(selection, listType);
    },
    { discrete: true },
  );
  return command;
};

describe('listToggleCommandOf', () => {
  it('removes the list for a selection in a list of the button’s type', () => {
    expect(
      commandFor(() => [list('bullet', [{ text: 'a' }])], 'bullet', 'a'),
    ).toBe(REMOVE_LIST_COMMAND);
  });

  it.each<ListType>(['bullet', 'number', 'check'])(
    'inserts a %s list for a selection in a paragraph',
    (listType) => {
      expect(commandFor(() => [paragraph('p')], listType, 'p')).toBe(
        listCommandOf(listType),
      );
    },
  );

  it('changes the type for a selection in a list of another type', () => {
    expect(
      commandFor(() => [list('number', [{ text: 'a' }])], 'bullet', 'a'),
    ).toBe(listCommandOf('bullet'));
  });

  it('inserts the list for a selection covering a list item and a paragraph', () => {
    expect(
      commandFor(
        () => [list('bullet', [{ text: 'a' }]), paragraph('p')],
        'bullet',
        'a',
        'p',
      ),
    ).toBe(listCommandOf('bullet'));
  });
});
