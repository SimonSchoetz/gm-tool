import type { LexicalNode } from 'lexical';
import { $isListItemNode, $isListNode } from '@lexical/list';
import type { ListItemNode, ListNode } from '@lexical/list';

declare const nestingWrapperBrand: unique symbol;

// A nesting wrapper is the list item Lexical makes to hold a sub-list: its first child is that list, and it follows the item whose sub-items the list holds.
export type NestingWrapper = ListItemNode & {
  readonly [nestingWrapperBrand]: true;
};

// A function declaration, against the arrow-function convention: an arrow cannot be typed with these two overloads without a type assertion.
export function subListOf(node: NestingWrapper): ListNode;
export function subListOf(node: LexicalNode | null): ListNode | null;
export function subListOf(node: LexicalNode | null): ListNode | null {
  if (!$isListItemNode(node)) return null;
  const first = node.getFirstChild();
  return $isListNode(first) ? first : null;
}
