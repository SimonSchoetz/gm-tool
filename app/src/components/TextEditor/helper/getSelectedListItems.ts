import {
  $findMatchingParent,
  type NodeKey,
  type RangeSelection,
} from 'lexical';
import { $isListItemNode, $isListNode, type ListItemNode } from '@lexical/list';
import { isNestingWrapper } from './isNestingWrapper';

// The list items a selection covers, in document order, or null where it covers anything that lies in no list item. Lists and nesting wrappers the selection passes through are no blocks of their own.
export const getSelectedListItems = (
  selection: RangeSelection,
): ListItemNode[] | null => {
  const items = new Map<NodeKey, ListItemNode>();
  for (const node of selection.getNodes()) {
    if ($isListNode(node) || isNestingWrapper(node)) continue;
    const item = $findMatchingParent(node, $isListItemNode);
    if (item === null) return null;
    items.set(item.getKey(), item);
  }
  return [...items.values()];
};
