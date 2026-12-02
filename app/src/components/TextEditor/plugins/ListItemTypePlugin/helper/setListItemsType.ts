import { $copyNode, type LexicalNode } from 'lexical';
import {
  $isListItemNode,
  $isListNode,
  type ListItemNode,
  type ListNode,
  type ListType,
} from '@lexical/list';
import { subListOf } from '../../../helper/subListOf';
import { wrappersAfter } from '../../../helper/wrappersAfter';

// A new, empty list standing in for part of `list`: its direction and format, counting from 1.
const copyOfList = (list: ListNode, type: ListType): ListNode =>
  $copyNode(list).setListType(type).setStart(1);

// What stands for a list among its siblings: the list itself at the top level, or, where `list` is held by a nesting wrapper, a wrapper like it holding the list.
const inWrapperLike = (list: ListNode, wrapper: ListItemNode | null) =>
  wrapper === null ? list : $copyNode(wrapper).append(list);

// The list a sibling stands for: itself, or the one its nesting wrapper holds; null for anything else.
const listStoodFor = (node: LexicalNode | null): ListNode | null =>
  $isListNode(node) ? node : subListOf(node);

// Appends the second sibling's list to the first's, where both stand for lists of one type, and removes the second.
const joinIfSameType = (
  first: LexicalNode | null,
  second: LexicalNode | null,
): void => {
  const target = listStoodFor(first);
  const source = listStoodFor(second);
  if (source === null || target?.getListType() !== source.getListType()) return;
  target.append(...source.getChildren());
  second?.remove();
};

// Moves one item, with its sub-items, into a list of the type, splitting its list around it.
const setItemType = (item: ListItemNode, type: ListType): void => {
  const list = item.getParentOrThrow();
  if (!$isListNode(list)) {
    throw new Error('A list item must have a list as its parent');
  }
  if (list.getListType() === type) return;

  const holder = list.getParentOrThrow();
  const wrapper = $isListItemNode(holder) ? holder : null;
  const wrappers = wrappersAfter(item);
  const tail = (wrappers.at(-1) ?? item).getNextSiblings();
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

// Gives each of the items the list type, leaving every other item's type as it is: an item's sub-items move with it and keep their own types, and a list beside the moved items that has the same type takes them in. Runs inside an editor update; the items keep their text nodes, so a selection on them stays.
export const $setListItemsType = (
  items: ListItemNode[],
  type: ListType,
): void => {
  for (const item of items) setItemType(item, type);
};
