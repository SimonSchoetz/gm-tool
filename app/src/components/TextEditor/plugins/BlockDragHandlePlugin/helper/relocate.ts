import { $isParagraphNode, type LexicalNode } from 'lexical';
import { $isListItemNode } from '@lexical/list';
import type { DropPlacement } from '../types/blockRow.type';
import { convertListUnitToParagraph } from './convertListUnitToParagraph';
import { moveListUnit } from './moveListUnit';

// Places the dragged block beside the target by what it is and where it lands. A landing in a list is for a paragraph or a list item beside a list item only; any other block, or target, with a depth is no position and nothing moves.
export const relocate = (
  dragged: LexicalNode,
  target: LexicalNode,
  placement: DropPlacement,
  depth: number | null,
): void => {
  if (depth !== null) {
    if (
      ($isListItemNode(dragged) || $isParagraphNode(dragged)) &&
      $isListItemNode(target)
    ) {
      moveListUnit(dragged, target, placement, depth);
    }
    return;
  }
  if ($isListItemNode(dragged)) {
    convertListUnitToParagraph(dragged, target, placement);
    return;
  }

  const neighbour =
    placement === 'before'
      ? target.getPreviousSibling()
      : target.getNextSibling();
  if (neighbour?.is(dragged)) return;
  if (placement === 'before') {
    target.insertBefore(dragged);
  } else {
    target.insertAfter(dragged);
  }
};
