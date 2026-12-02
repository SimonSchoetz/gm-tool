import { useEffect } from 'react';
import { useLexicalComposerContext } from '@lexical/react/LexicalComposerContext';
import type { ListType } from '@lexical/list';
import {
  $getSelection,
  $isRangeSelection,
  COMMAND_PRIORITY_NORMAL,
  mergeRegister,
} from 'lexical';
import { getSelectedListItems } from '../../helper/getSelectedListItems';
import { listCommandOf } from '../../helper/listCommandOf';
import { $setListItemsType } from './helper/setListItemsType';

const LIST_TYPES: ListType[] = ['bullet', 'number', 'check'];

// Makes the list commands change only the selected list items. Where the selection covers anything else it leaves the command to the list library, which registers at a lower priority and replaces whole lists.
export const ListItemTypePlugin = (): null => {
  const [editor] = useLexicalComposerContext();

  useEffect(
    () =>
      mergeRegister(
        ...LIST_TYPES.map((type) =>
          editor.registerCommand(
            listCommandOf(type),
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
