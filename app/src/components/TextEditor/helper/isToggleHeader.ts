import type { LexicalNode } from 'lexical';
import { $isToggleNode } from '../nodes/ToggleNode';
import { resolveTopLevelBlock } from './resolveTopLevelBlock';

// A toggle's body is a container of its own, so a block inside it does not count.
export const isToggleHeader = (node: LexicalNode): boolean =>
  $isToggleNode(resolveTopLevelBlock(node).getParent());
