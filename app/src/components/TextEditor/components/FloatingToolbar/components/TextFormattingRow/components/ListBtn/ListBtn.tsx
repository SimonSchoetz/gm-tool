import { FCProps } from '@/types/fcProps.type';
import { useLexicalComposerContext } from '@lexical/react/LexicalComposerContext';
import { $getSelection, $isRangeSelection } from 'lexical';
import type { ListType } from '@lexical/list';
import { LucideIcon } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import {
  SELECTION_CHANGE_COMMAND,
  COMMAND_PRIORITY_LOW,
  mergeRegister,
} from 'lexical';
import { isToggleHeader } from '../../../../../../helper/isToggleHeader';
import { BaseBtn } from '../../../BaseBtn/BaseBtn';
import { isCurrentListType } from './helper/isCurrentListType';
import { listToggleCommandOf } from './helper/listToggleCommandOf';
import './ListBtn.css';

type Props = {
  label: string;
  listType: ListType;
  icon: LucideIcon;
};

export const ListBtn: FCProps<Props> = ({ label, listType, icon }) => {
  const [editor] = useLexicalComposerContext();
  const [isActive, setIsActive] = useState(false);

  // Consumer: the effect below, which lists this in its dependency array.
  const handleStateUpdate = useCallback(() => {
    const selection = $getSelection();
    if ($isRangeSelection(selection)) {
      setIsActive(isCurrentListType(selection, listType));
    }
  }, [listType]);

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
        if (isToggleHeader(selection.anchor.getNode())) return;

        editor.dispatchCommand(
          listToggleCommandOf(selection, listType),
          undefined,
        );
      }
    });
  };

  return (
    <BaseBtn
      label={label}
      icon={icon}
      isActive={isActive}
      onClick={handleListToggle}
    />
  );
};
