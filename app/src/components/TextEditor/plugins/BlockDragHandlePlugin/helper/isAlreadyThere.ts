import type { ListItemNode } from '@lexical/list';
import type { ParagraphNode } from 'lexical';
import { unitEndOf } from '../../../helper/unitEndOf';
import type { DropPlacement } from '../types/blockRow.type';

// Whether the unit already stands where the move would put it: directly before the target item, or directly after the target's own unit. A paragraph stands in no list.
export const isAlreadyThere = (
  dragged: ParagraphNode | ListItemNode,
  target: ListItemNode,
  placement: DropPlacement,
  depth: number,
): boolean =>
  placement === 'before'
    ? target.getPreviousSibling()?.is(unitEndOf(dragged)) === true
    : depth <= target.getIndent() &&
      unitEndOf(target).getNextSibling()?.is(dragged) === true;
