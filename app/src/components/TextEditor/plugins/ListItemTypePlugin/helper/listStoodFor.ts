import type { LexicalNode } from 'lexical';
import { $isListNode, type ListNode } from '@lexical/list';
import { subListOf } from '../../../helper/subListOf';

export const listStoodFor = (node: LexicalNode | null): ListNode | null =>
  $isListNode(node) ? node : subListOf(node);
