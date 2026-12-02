import type { LexicalNode } from 'lexical';
import { $isListItemNode, $isListNode } from '@lexical/list';

// The container a block stands in, the root or a toggle's body: for a list item, the one its root list stands in.
export const containerOf = (node: LexicalNode): LexicalNode | null => {
  const parent = node.getParent();
  return $isListNode(parent) || $isListItemNode(parent)
    ? containerOf(parent)
    : parent;
};
