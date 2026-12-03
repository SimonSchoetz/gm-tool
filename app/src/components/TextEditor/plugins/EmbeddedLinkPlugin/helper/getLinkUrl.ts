import { $isLinkNode } from '@lexical/link';
import type { LexicalNode } from 'lexical';

// The URL of the link a node is, or sits directly in; null outside a link.
export const getLinkUrl = (node: LexicalNode): string | null => {
  if ($isLinkNode(node)) return node.getURL();
  const parent = node.getParent();
  return $isLinkNode(parent) ? parent.getURL() : null;
};
