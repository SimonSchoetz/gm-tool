import { $copyNode } from 'lexical';
import type { ListItemNode, ListNode } from '@lexical/list';

// A list that takes a place among the items of another list needs a nesting wrapper of its own: `wrapper` is the model it is copied from, null where the list stands outside any list.
export const inWrapperLike = (
  list: ListNode,
  wrapper: ListItemNode | null,
): ListNode | ListItemNode =>
  wrapper === null ? list : $copyNode(wrapper).append(list);
