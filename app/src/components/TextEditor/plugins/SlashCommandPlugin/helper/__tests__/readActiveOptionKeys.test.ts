import { describe, expect, it } from 'vitest';
import { $setSelection } from 'lexical';
import { SLASH_COMMAND_OPTIONS } from '../../slashCommandOptions';
import { readActiveOptionKeys } from '../readActiveOptionKeys';
import {
  makeEditor,
  setRootChildren,
} from '../../../__tests__/support/editorBlockFixtures';
import {
  $selectTexts,
  listWithSplitSubItems,
} from '../../../__tests__/support/listFixtures';

const editorWithCaretInNumberedSubList = () => {
  const editor = makeEditor();
  setRootChildren(editor, () => [listWithSplitSubItems()]);
  editor.update(
    () => {
      $selectTexts('a2');
    },
    { discrete: true },
  );
  return editor;
};

describe('readActiveOptionKeys', () => {
  it('names the options active for the block that holds the selection’s anchor', () => {
    const editor = editorWithCaretInNumberedSubList();

    expect(readActiveOptionKeys(editor, SLASH_COMMAND_OPTIONS)).toEqual(
      new Set(['Numbered list']),
    );
  });

  it('names none without a selection', () => {
    const editor = editorWithCaretInNumberedSubList();
    editor.update(
      () => {
        $setSelection(null);
      },
      { discrete: true },
    );

    expect(readActiveOptionKeys(editor, SLASH_COMMAND_OPTIONS)).toEqual(
      new Set(),
    );
  });
});
