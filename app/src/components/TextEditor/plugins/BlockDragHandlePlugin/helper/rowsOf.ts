import { $isParagraphNode } from 'lexical';
import type { ElementNode, LexicalEditor, NodeKey } from 'lexical';
import { $isListNode } from '@lexical/list';
import { $isToggleBodyNode } from '../../../nodes/ToggleBodyNode';
import { $isToggleNode } from '../../../nodes/ToggleNode';
import type { BlockRow } from '../types/blockRow.type';
import { marginInPixels } from './marginInPixels';
import { rootListRows } from './rootListRows';

// The rows of the container's blocks in document order, an open toggle's body blocks after its own row; a block without a rendered element gets none.
export const rowsOf = (
  editor: LexicalEditor,
  container: ElementNode,
  ancestry: readonly NodeKey[],
): BlockRow[] =>
  container.getChildren().flatMap((child) => {
    if ($isListNode(child)) return rootListRows(editor, child, ancestry);
    const key = child.getKey();
    const element = editor.getElementByKey(key);
    if (element === null) return [];
    const isToggle = $isToggleNode(child);
    const header = isToggle ? child.getFirstChild() : null;
    const headerElement =
      header === null ? null : editor.getElementByKey(header.getKey());
    const bandRect = (headerElement ?? element).getBoundingClientRect();
    const unitRect = element.getBoundingClientRect();
    const style = getComputedStyle(element);
    const row: BlockRow = {
      key,
      element,
      endElement: element,
      top: bandRect.top,
      bottom: bandRect.bottom,
      unitBottom: unitRect.bottom,
      left: unitRect.left,
      markerLeft: unitRect.left,
      marginTop: marginInPixels(style.marginTop),
      marginBottom: marginInPixels(style.marginBottom),
      ancestry,
      canJoinList: $isParagraphNode(child),
      list: null,
    };
    const body = isToggle && !child.isCollapsed() ? child.getLastChild() : null;
    return $isToggleBodyNode(body)
      ? [row, ...rowsOf(editor, body, [...ancestry, key])]
      : [row];
  });
