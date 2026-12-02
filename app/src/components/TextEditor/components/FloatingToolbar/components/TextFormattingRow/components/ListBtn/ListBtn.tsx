import { FCProps } from '@/types/fcProps.type';
import { useLexicalComposerContext } from '@lexical/react/LexicalComposerContext';
import { $getSelection, $isRangeSelection, RangeSelection } from 'lexical';
import {
  INSERT_ORDERED_LIST_COMMAND,
  INSERT_UNORDERED_LIST_COMMAND,
  INSERT_CHECK_LIST_COMMAND,
  REMOVE_LIST_COMMAND,
  $isListNode,
} from '@lexical/list';
import { LucideIcon } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import {
  SELECTION_CHANGE_COMMAND,
  COMMAND_PRIORITY_LOW,
  mergeRegister,
} from 'lexical';
import { $isToggleNode } from '../../../../../../nodes/ToggleNode';
import { resolveTopLevelBlock } from '../../../../../../helper/resolveTopLevelBlock';
import { resolveCaretBlock } from '../../../../../../helper/resolveCaretBlock';
import { getSelectedListItems } from '../../../../../../helper/getSelectedListItems';
import { BaseBtn } from '../../../BaseBtn/BaseBtn';
import './ListBtn.css';

type ListType = 'bullet' | 'number' | 'check';

type Props = {
  label: string;
  listType: ListType;
  icon: LucideIcon;
};

export const ListBtn: FCProps<Props> = ({
  label,
  listType,
  icon,
  ...props
}) => {
  const [editor] = useLexicalComposerContext();
  const [isActive, setIsActive] = useState(false);

  // The button is active only where the selection is list items alone, each in a list of its type; anything else converts when pressed.
  const isCurrentListType = useCallback(
    (selection: RangeSelection): boolean =>
      getSelectedListItems(selection)?.every((item) => {
        const block = resolveCaretBlock(item);
        return $isListNode(block) && block.getListType() === listType;
      }) ?? false,
    [listType],
  );

  const handleStateUpdate = useCallback(() => {
    const selection = $getSelection();
    if ($isRangeSelection(selection)) {
      setIsActive(isCurrentListType(selection));
    }
  }, [isCurrentListType]);

  useEffect(() => {
    editor.getEditorState().read(handleStateUpdate);

    return mergeRegister(
      editor.registerUpdateListener(({ editorState }) => {
        editorState.read(handleStateUpdate);
      }),
      editor.registerCommand(
        SELECTION_CHANGE_COMMAND,
        () => {
          editor.getEditorState().read(handleStateUpdate);
          return false;
        },
        COMMAND_PRIORITY_LOW,
      ),
    );
  }, [editor, handleStateUpdate]);

  const handleListToggle = () => {
    editor.update(() => {
      const selection = $getSelection();

      if ($isRangeSelection(selection)) {
        const anchorNode = selection.anchor.getNode();
        const element = resolveTopLevelBlock(anchorNode);
        if ($isToggleNode(element.getParent())) return;

        const isCurrentlyTargetType = isCurrentListType(selection);

        if (isCurrentlyTargetType) {
          editor.dispatchCommand(REMOVE_LIST_COMMAND, undefined);
        } else if (listType === 'bullet') {
          editor.dispatchCommand(INSERT_UNORDERED_LIST_COMMAND, undefined);
        } else if (listType === 'number') {
          editor.dispatchCommand(INSERT_ORDERED_LIST_COMMAND, undefined);
        } else {
          editor.dispatchCommand(INSERT_CHECK_LIST_COMMAND, undefined);
        }
      }
    });
  };

  return (
    <BaseBtn
      label={label}
      icon={icon}
      isActive={isActive}
      onClick={handleListToggle}
      {...props}
    />
  );
};
