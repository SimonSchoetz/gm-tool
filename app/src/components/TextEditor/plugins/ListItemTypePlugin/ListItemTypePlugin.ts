import { useEffect } from 'react';
import { useLexicalComposerContext } from '@lexical/react/LexicalComposerContext';
import {
  INSERT_CHECK_LIST_COMMAND,
  INSERT_ORDERED_LIST_COMMAND,
  INSERT_UNORDERED_LIST_COMMAND,
  type ListType,
} from '@lexical/list';
import {
  $getSelection,
  $isRangeSelection,
  COMMAND_PRIORITY_NORMAL,
  mergeRegister,
  type LexicalCommand,
} from 'lexical';
import { getSelectedListItems } from '../../helper/getSelectedListItems';
import { $setListItemsType } from './helper/setListItemsType';

const LIST_COMMANDS: [LexicalCommand<void>, ListType][] = [
  [INSERT_UNORDERED_LIST_COMMAND, 'bullet'],
  [INSERT_ORDERED_LIST_COMMAND, 'number'],
  [INSERT_CHECK_LIST_COMMAND, 'check'],
];

// Makes the list commands change only the selected list items. Where the selection covers anything else it leaves the command to the list library, which registers at a lower priority and replaces whole lists.
export const ListItemTypePlugin = (): null => {
  const [editor] = useLexicalComposerContext();

  useEffect(
    () =>
      mergeRegister(
        ...LIST_COMMANDS.map(([command, type]) =>
          editor.registerCommand(
            command,
            () => {
              const selection = $getSelection();
              if (!$isRangeSelection(selection)) return false;
              const items = getSelectedListItems(selection);
              if (items === null) return false;
              $setListItemsType(items, type);
              return true;
            },
            COMMAND_PRIORITY_NORMAL,
          ),
        ),
      ),
    [editor],
  );

  return null;
};
