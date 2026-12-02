import { $isListItemNode } from '@lexical/list';
import type { ListItemNode } from '@lexical/list';
import { isNestingWrapper } from '../../../helper/isNestingWrapper';
import { subListOf } from '../../../helper/subListOf';
import { wrappersAfter } from '../../../helper/wrappersAfter';

export type UnitItem = { item: ListItemNode; relativeDepth: number };

// The unit's real items in document order, each with its depth relative to the unit's own item; the nesting wrappers after an item are read with it.
export const unitItems = (
  item: ListItemNode,
  relativeDepth: number,
): UnitItem[] => [
  { item, relativeDepth },
  ...wrappersAfter(item)
    .flatMap((wrapper) => subListOf(wrapper).getChildren())
    .flatMap((child) =>
      $isListItemNode(child) && !isNestingWrapper(child)
        ? unitItems(child, relativeDepth + 1)
        : [],
    ),
];
