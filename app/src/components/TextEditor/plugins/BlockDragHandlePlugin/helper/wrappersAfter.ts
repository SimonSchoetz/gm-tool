import { $isListItemNode } from '@lexical/list';
import type { ListItemNode } from '@lexical/list';
import type { LexicalNode } from 'lexical';
import { subListOf } from './subListOf';

// The nesting wrappers that follow a node without a gap, in order: the sub-items of a list item, which stand in several wrappers where some of them are in lists of different styles. Empty for a node with none after it.
export const wrappersAfter = (node: LexicalNode): ListItemNode[] => {
  const next = node.getNextSibling();
  return $isListItemNode(next) && subListOf(next) !== null
    ? [next, ...wrappersAfter(next)]
    : [];
};
