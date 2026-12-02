import { $isListNode, type ListItemNode, type ListType } from '@lexical/list';
import { isNestingWrapper } from '../../../helper/isNestingWrapper';
import { unitEndOf } from '../../../helper/unitEndOf';
import { wrappersAfter } from '../../../helper/wrappersAfter';
import { copyOfList } from './copyOfList';
import { inWrapperLike } from './inWrapperLike';
import { joinIfSameType } from './joinIfSameType';

// Moves one item, with its sub-items, into a list of the type, splitting its list around it.
export const setItemType = (item: ListItemNode, type: ListType): void => {
  const list = item.getParentOrThrow();
  if (!$isListNode(list)) {
    throw new Error('A list item must have a list as its parent');
  }
  if (list.getListType() === type) return;

  const holder = list.getParentOrThrow();
  const wrapper = isNestingWrapper(holder) ? holder : null;
  const wrappers = wrappersAfter(item);
  const tail = unitEndOf(item).getNextSiblings();
  const isFirst = item.getPreviousSibling() === null;
  const unitList = copyOfList(list, type);
  // The unit's list takes the original's place where nothing stays before the unit, and otherwise stands behind it; `placed` is what then stands for it among the siblings.
  const placed = isFirst
    ? (wrapper ?? unitList)
    : inWrapperLike(unitList, wrapper);
  if (isFirst) {
    list.insertBefore(unitList);
  } else {
    (wrapper ?? list).insertAfter(placed);
  }
  unitList.append(item, ...wrappers);
  if (tail.length > 0) {
    const tailList = copyOfList(list, list.getListType());
    placed.insertAfter(inWrapperLike(tailList, wrapper));
    tailList.append(...tail);
  }
  if (isFirst) list.remove();

  joinIfSameType(placed, placed.getNextSibling());
  joinIfSameType(placed.getPreviousSibling(), placed);
};
