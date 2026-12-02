import type { ListItemNode, ListType } from '@lexical/list';
import { setItemType } from './setItemType';

// Gives each of the items the list type, leaving every other item's type as it is: an item's sub-items move with it and keep their own types, and a list beside the moved items that has the same type takes them in. Runs inside an editor update; the items keep their text nodes, so a selection on them stays.
export const $setListItemsType = (
  items: ListItemNode[],
  type: ListType,
): void => {
  for (const item of items) setItemType(item, type);
};
