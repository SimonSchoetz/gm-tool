import { $copyNode } from 'lexical';
import type { ListItemNode, ListNode } from '@lexical/list';

// What stands for a list among its siblings: the list itself at the top level, or, where `list` is held by a nesting wrapper, a wrapper like it holding the list.
export const inWrapperLike = (
  list: ListNode,
  wrapper: ListItemNode | null,
): ListNode | ListItemNode =>
  wrapper === null ? list : $copyNode(wrapper).append(list);
