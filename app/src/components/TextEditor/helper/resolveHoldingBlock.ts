import { $findMatchingParent, type LexicalNode } from 'lexical';
import { $isListItemNode } from '@lexical/list';
import { resolveTopLevelBlock } from './resolveTopLevelBlock';

// The block that decides the type of the list directly holding the node, or the top-level block outside any list.
export const resolveHoldingBlock = (node: LexicalNode): LexicalNode => {
  const item = $findMatchingParent(node, $isListItemNode);
  return item === null ? resolveTopLevelBlock(node) : item.getParentOrThrow();
};
