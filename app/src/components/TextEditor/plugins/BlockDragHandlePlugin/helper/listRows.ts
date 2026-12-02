import type { LexicalEditor, NodeKey } from 'lexical';
import { $isListItemNode } from '@lexical/list';
import type { ListNode } from '@lexical/list';
import { isNestingWrapper } from '../../../helper/isNestingWrapper';
import { subListOf } from '../../../helper/subListOf';
import { unitEndOf } from '../../../helper/unitEndOf';
import type { BlockRow, RootList } from '../types/blockRow.type';
import { marginInPixels } from './marginInPixels';

// One row for each item of the list and of the lists nested in it, in document order; an item without a rendered element gets none.
export const listRows = (
  editor: LexicalEditor,
  list: ListNode,
  root: RootList,
  ancestry: readonly NodeKey[],
): BlockRow[] =>
  list.getChildren().flatMap((item) => {
    const subList = subListOf(item);
    if (subList !== null) {
      // A wrapper's list holds the sub-items of the closest item before it that is no wrapper; with only wrappers before it, they have no parent item.
      const parent =
        item
          .getPreviousSiblings()
          .findLast((sibling) => !isNestingWrapper(sibling)) ?? null;
      return listRows(
        editor,
        subList,
        root,
        parent === null ? ancestry : [...ancestry, parent.getKey()],
      );
    }
    if (!$isListItemNode(item)) return [];
    const element = editor.getElementByKey(item.getKey());
    if (element === null) return [];
    const end = unitEndOf(item);
    const endElement = editor.getElementByKey(end.getKey()) ?? element;
    const rect = element.getBoundingClientRect();
    const key = item.getKey();
    const row: BlockRow = {
      key,
      element,
      endElement,
      top: rect.top,
      bottom: rect.bottom,
      unitBottom: endElement.getBoundingClientRect().bottom,
      left: rect.left,
      markerLeft: rect.left - root.step,
      marginTop: marginInPixels(getComputedStyle(element).marginTop),
      marginBottom: marginInPixels(getComputedStyle(endElement).marginBottom),
      ancestry,
      canJoinList: true,
      list: {
        depth: item.getIndent(),
        step: root.step,
        rootKey: root.key,
        rootElement: root.element,
        rootMarginTop: root.marginTop,
        rootMarginBottom: root.marginBottom,
      },
    };
    return [row];
  });
