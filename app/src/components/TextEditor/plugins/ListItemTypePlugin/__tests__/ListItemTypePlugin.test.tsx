import { describe, expect, it } from 'vitest';
import {
  $getRoot,
  $setSelection,
  COMMAND_PRIORITY_LOW,
  type LexicalCommand,
  type LexicalEditor,
} from 'lexical';
import {
  INSERT_CHECK_LIST_COMMAND,
  INSERT_ORDERED_LIST_COMMAND,
  INSERT_UNORDERED_LIST_COMMAND,
} from '@lexical/list';
import { CheckListPlugin } from '@lexical/react/LexicalCheckListPlugin';
import { ListPlugin } from '@lexical/react/LexicalListPlugin';
import { ListItemTypePlugin } from '../ListItemTypePlugin';
import { paragraph } from '../../__tests__/support/editorBlockFixtures';
import { mountEditor, updateEditor } from '../../__tests__/support/mountEditor';
import {
  $selectTexts,
  list,
  listOutlineOfRoot,
} from '../../__tests__/support/listFixtures';

// The list library's own plugins are mounted with this one, as in the text editor, so a command this one does not take is theirs.
const mountLists = (): LexicalEditor =>
  mountEditor(
    <>
      <ListPlugin />
      <CheckListPlugin />
      <ListItemTypePlugin />
    </>,
  );

const dispatchWith = (
  editor: LexicalEditor,
  command: LexicalCommand<void>,
  select: () => void,
) => {
  updateEditor(editor, () => {
    select();
    editor.dispatchCommand(command, undefined);
  });
};

const build = (editor: LexicalEditor) => {
  updateEditor(editor, () => {
    $getRoot()
      .clear()
      .append(list('bullet', [{ text: 'a' }, { text: 'b' }, { text: 'c' }]));
  });
};

describe('ListItemTypePlugin', () => {
  it.each([
    ['numbered', INSERT_ORDERED_LIST_COMMAND, 'number(b)'],
    ['check', INSERT_CHECK_LIST_COMMAND, 'check(☐b)'],
  ])(
    'makes only the item at the caret %s when its command is run there',
    (_name, command, middle) => {
      const editor = mountLists();
      build(editor);

      dispatchWith(editor, command, () => {
        $selectTexts('b');
      });

      expect(listOutlineOfRoot(editor)).toEqual([
        'bullet(a)',
        middle,
        'bullet(c)',
      ]);
    },
  );

  it('makes only the item at the caret a bullet when that command is run in a numbered list', () => {
    const editor = mountLists();
    updateEditor(editor, () => {
      $getRoot()
        .clear()
        .append(list('number', [{ text: 'a' }, { text: 'b' }]));
    });

    dispatchWith(editor, INSERT_UNORDERED_LIST_COMMAND, () => {
      $selectTexts('b');
    });

    expect(listOutlineOfRoot(editor)).toEqual(['number(a)', 'bullet(b)']);
  });

  it('changes only the selected items of a list', () => {
    const editor = mountLists();
    build(editor);

    dispatchWith(editor, INSERT_ORDERED_LIST_COMMAND, () => {
      $selectTexts('a', 'b');
    });

    expect(listOutlineOfRoot(editor)).toEqual(['number(a,b)', 'bullet(c)']);
  });

  it('leaves a selection that covers more than list items to the list library, which replaces the whole list', () => {
    const editor = mountLists();
    updateEditor(editor, () => {
      $getRoot()
        .clear()
        .append(paragraph('p'), list('bullet', [{ text: 'a' }, { text: 'b' }]));
    });

    dispatchWith(editor, INSERT_ORDERED_LIST_COMMAND, () => {
      $selectTexts('p', 'a');
    });

    expect(listOutlineOfRoot(editor)).toEqual(['number(p,a,b)']);
  });

  // A handler registered at a lower priority stands where the list library's own handlers stand.
  const isPassedOn = (select: () => void): boolean => {
    const editor = mountEditor(<ListItemTypePlugin />);
    build(editor);
    let isReached = false;
    editor.registerCommand(
      INSERT_ORDERED_LIST_COMMAND,
      () => {
        isReached = true;
        return false;
      },
      COMMAND_PRIORITY_LOW,
    );
    dispatchWith(editor, INSERT_ORDERED_LIST_COMMAND, select);
    return isReached;
  };

  it('passes a command without a text selection on to the handlers behind it', () => {
    expect(
      isPassedOn(() => {
        $setSelection(null);
      }),
    ).toBe(true);
  });

  it('keeps a command it carried out from the handlers behind it, which would replace the whole list', () => {
    expect(
      isPassedOn(() => {
        $selectTexts('b');
      }),
    ).toBe(false);
  });
});
