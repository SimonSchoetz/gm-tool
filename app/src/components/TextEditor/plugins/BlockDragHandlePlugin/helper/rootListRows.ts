import type { LexicalEditor, NodeKey } from 'lexical';
import type { ListNode } from '@lexical/list';
import type { BlockRow, RootList } from '../types/blockRow.type';
import { listRows } from './listRows';
import { marginInPixels } from './marginInPixels';

// The rows of a list standing in the root or in a toggle body; none when it is not rendered.
export const rootListRows = (
  editor: LexicalEditor,
  list: ListNode,
  ancestry: readonly NodeKey[],
): BlockRow[] => {
  const element = editor.getElementByKey(list.getKey());
  if (element === null) return [];
  const style = getComputedStyle(element);
  const root: RootList = {
    key: list.getKey(),
    element,
    step: marginInPixels(style.paddingLeft),
    marginTop: marginInPixels(style.marginTop),
    marginBottom: marginInPixels(style.marginBottom),
  };
  return listRows(editor, list, root, ancestry);
};
