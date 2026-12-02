import type { RangeSelection } from 'lexical';
import { $isListNode, type ListType } from '@lexical/list';
import { getSelectedListItems } from '../../../../../../../helper/getSelectedListItems';
import { resolveHoldingBlock } from '../../../../../../../helper/resolveHoldingBlock';

// False means that pressing the list button converts the selection instead of turning the list into paragraphs.
export const isCurrentListType = (
  selection: RangeSelection,
  listType: ListType,
): boolean =>
  getSelectedListItems(selection)?.every((item) => {
    const block = resolveHoldingBlock(item);
    return $isListNode(block) && block.getListType() === listType;
  }) ?? false;
