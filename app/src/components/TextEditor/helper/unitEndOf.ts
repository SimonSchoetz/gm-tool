import type { LexicalNode } from 'lexical';
import { wrappersAfter } from './wrappersAfter';

// A unit is a node together with the nesting wrappers after it, which hold its sub-items.
export const unitEndOf = (node: LexicalNode): LexicalNode =>
  wrappersAfter(node).at(-1) ?? node;
