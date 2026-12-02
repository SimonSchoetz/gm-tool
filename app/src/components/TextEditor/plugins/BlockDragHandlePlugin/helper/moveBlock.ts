import {
  $addUpdateTag,
  $createParagraphNode,
  $getNodeByKey,
  HISTORY_PUSH_TAG,
  type NodeKey,
} from 'lexical';
import { $isToggleBodyNode } from '../../../nodes/ToggleBodyNode';
import type { DropPlacement } from '../types/blockRow.type';
import { containerOf } from './containerOf';
import { isInsideDragged } from './isInsideDragged';
import { relocate } from './relocate';

// Moves the dragged block, with everything inside it, beside the target node, which may be in another container: the root or an open toggle's body. `depth` is the list depth the block lands at, or null where it lands outside every list: a paragraph or a list item landing in a list becomes an item of that list, and a list item landing outside every list becomes a paragraph. Runs inside an editor update. A position that leaves the arrangement as it is writes nothing: no node turns dirty, so no history entry and no save follow. A position inside the dragged block itself is no position. A move that happens tags the update so it is its own history entry: undo reverts the drop alone, never the typing before it. A toggle body the move leaves without a block gets one empty paragraph, since a body is never empty.
export const moveBlock = (
  draggedKey: NodeKey,
  targetKey: NodeKey,
  placement: DropPlacement,
  depth: number | null,
): void => {
  const dragged = $getNodeByKey(draggedKey);
  const target = $getNodeByKey(targetKey);
  if (
    dragged === null ||
    target === null ||
    dragged.is(target) ||
    isInsideDragged(dragged, target)
  ) {
    return;
  }

  const sourceContainer = containerOf(dragged);
  // An update that changes no node commits nothing, so the tag does no harm where the move turns out to leave things as they are.
  $addUpdateTag(HISTORY_PUSH_TAG);
  relocate(dragged, target, placement, depth);
  if ($isToggleBodyNode(sourceContainer) && sourceContainer.isEmpty()) {
    sourceContainer.append($createParagraphNode());
  }
};
