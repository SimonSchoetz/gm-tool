import type { LexicalNode } from 'lexical';
import { $isListItemNode } from '@lexical/list';
import { wrappersAfter } from '../../../helper/wrappersAfter';

// Whether the target lies inside the dragged block: among its children, or, for a list item, among its sub-items.
export const isInsideDragged = (
  dragged: LexicalNode,
  target: LexicalNode,
): boolean =>
  dragged.isParentOf(target) ||
  ($isListItemNode(dragged) &&
    wrappersAfter(dragged).some((wrapper) => wrapper.isParentOf(target)));
