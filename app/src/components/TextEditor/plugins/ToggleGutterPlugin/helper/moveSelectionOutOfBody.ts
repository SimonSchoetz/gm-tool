import { $getSelection, $isElementNode, $isRangeSelection } from 'lexical';
import { $isToggleBodyNode } from '../../../nodes/ToggleBodyNode';
import type { ToggleNode } from '../../../nodes/ToggleNode';

export const $moveSelectionOutOfBody = (toggle: ToggleNode) => {
  const selection = $getSelection();
  if (!$isRangeSelection(selection)) return;

  const header = toggle.getFirstChild();
  const body = toggle.getLastChild();
  if (!$isElementNode(header) || !$isToggleBodyNode(body)) return;

  const isInBody = [
    selection.anchor.getNode(),
    selection.focus.getNode(),
    ...selection.getNodes(),
  ].some((selected) => body.is(selected) || body.isParentOf(selected));
  if (isInBody) header.selectEnd();
};
