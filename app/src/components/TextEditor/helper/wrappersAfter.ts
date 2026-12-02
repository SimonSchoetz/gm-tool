import type { LexicalNode } from 'lexical';
import { isNestingWrapper } from './isNestingWrapper';
import type { NestingWrapper } from './subListOf';

// The nesting wrappers that follow a node without a gap, in order: the sub-items of a list item, which stand in several wrappers where some of them are in lists of different styles.
export const wrappersAfter = (node: LexicalNode): NestingWrapper[] => {
  const next = node.getNextSibling();
  return isNestingWrapper(next) ? [next, ...wrappersAfter(next)] : [];
};
