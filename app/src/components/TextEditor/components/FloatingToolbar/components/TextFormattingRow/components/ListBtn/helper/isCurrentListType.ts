import type { RangeSelection } from 'lexical';
import { $isListNode, type ListType } from '@lexical/list';
import { getSelectedListItems } from '../../../../../../../helper/getSelectedListItems';
import { resolveHoldingBlock } from '../../../../../../../helper/resolveHoldingBlock';

// True only where the selection is list items alone, each in a list of the type; anything else converts when the list button is pressed.
export const isCurrentListType = (
  selection: RangeSelection,
  listType: ListType,
): boolean =>
  getSelectedListItems(selection)?.every((item) => {
    const block = resolveHoldingBlock(item);
    return $isListNode(block) && block.getListType() === listType;
  }) ?? false;
