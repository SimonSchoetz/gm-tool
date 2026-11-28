import { findCheckItem } from './findCheckItem';

// The check item whose drawn checkbox a mouse or pen press at `clientX` lies on. The box is drawn left of the item, in the list's padding, in a right-to-left item too (TextEditor.css places it with a physical `left`), and the area left of an item belongs to its list, so a press that targets the item left of its edge is on the box.
export const findPressedCheckItem = (
  target: EventTarget | null,
  clientX: number,
): HTMLLIElement | null => {
  const item = findCheckItem(target);
  if (item === null) return null;

  return clientX < item.getBoundingClientRect().left ? item : null;
};
