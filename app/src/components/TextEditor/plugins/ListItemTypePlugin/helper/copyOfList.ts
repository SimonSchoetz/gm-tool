import { $copyNode } from 'lexical';
import type { ListNode, ListType } from '@lexical/list';

// Starts at 1, since a numbered run that follows an item of another type is a list of its own.
export const copyOfList = (list: ListNode, type: ListType): ListNode =>
  $copyNode(list).setListType(type).setStart(1);
