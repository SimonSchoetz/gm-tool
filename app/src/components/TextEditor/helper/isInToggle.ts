import type { LexicalNode } from 'lexical';
import { $isToggleNode } from '../nodes/ToggleNode';
import { resolveTopLevelBlock } from './resolveTopLevelBlock';

// Whether the node's top-level block is a child of a toggle, as a toggle's header is.
export const isInToggle = (node: LexicalNode): boolean =>
  $isToggleNode(resolveTopLevelBlock(node).getParent());
