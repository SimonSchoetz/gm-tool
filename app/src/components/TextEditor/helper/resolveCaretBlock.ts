import { $findMatchingParent, type LexicalNode } from 'lexical';
import { $isListItemNode } from '@lexical/list';
import { resolveTopLevelBlock } from './resolveTopLevelBlock';

// The block whose type a node in the document reads as: for a node inside a list item, the list that directly holds the item, so an item of a nested or a later list reads as its own list's type; otherwise the node's top-level block.
export const resolveCaretBlock = (node: LexicalNode): LexicalNode => {
  const item = $findMatchingParent(node, $isListItemNode);
  return item === null ? resolveTopLevelBlock(node) : item.getParentOrThrow();
};
