import { $isListNode } from '@lexical/list';
import type { ListItemNode } from '@lexical/list';
import { $createParagraphNode } from 'lexical';
import type { LexicalNode } from 'lexical';
import { wrappersAfter } from '../../../helper/wrappersAfter';
import type { DropPlacement } from './collectBlockRows';
import { removeListUnit } from './removeListUnit';

// Turns a list item that leaves every list into a paragraph beside `target`, taking over the item's children so its text and inline formatting stay, and removes the item. The lists holding its sub-items follow the paragraph, each one level shallower than before, so every sub-item keeps its list's type and its check state; the editor library joins neighbouring lists of one type. A check state of the item itself is dropped.
export const convertListUnitToParagraph = (
  item: ListItemNode,
  target: LexicalNode,
  placement: DropPlacement,
): void => {
  if (!$isListNode(item.getParentOrThrow())) {
    throw new Error('A list item must have a list as its parent');
  }
  const subLists = wrappersAfter(item).flatMap((wrapper) =>
    wrapper.getChildren(),
  );
  const paragraph = $createParagraphNode();
  paragraph.append(...item.getChildren());
  // The paragraph goes in before the item is removed: the target may be the item's own list, which Lexical removes with its last item.
  if (placement === 'before') {
    target.insertBefore(paragraph);
  } else {
    target.insertAfter(paragraph);
  }
  removeListUnit(item);
  subLists.reduce<LexicalNode>(
    (previous, subList) => previous.insertAfter(subList),
    paragraph,
  );
};
