import type { LexicalNode } from 'lexical';
import { subListOf, type NestingWrapper } from './subListOf';

export const isNestingWrapper = (
  node: LexicalNode | null,
): node is NestingWrapper => subListOf(node) !== null;
