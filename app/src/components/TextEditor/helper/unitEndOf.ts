import type { LexicalNode } from 'lexical';
import { wrappersAfter } from './wrappersAfter';

// The last node of a unit: the last nesting wrapper after the node, or the node itself when it has none.
export const unitEndOf = (node: LexicalNode): LexicalNode =>
  wrappersAfter(node).at(-1) ?? node;
