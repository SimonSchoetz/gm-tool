import { LEXICAL_TOUCH_CLICK_AREA_PADDING } from '../CheckListClickPlugin.constants';
import { findCheckItem } from './findCheckItem';

// The check item a touch press at `clientX` ticks. This is the window Lexical's check list tests a touch press against while the checkbox's ::before has no width: around the item's left edge, or around its right edge in a right-to-left item, although the box is not drawn there.
export const findTouchedCheckItem = (
  target: EventTarget | null,
  clientX: number,
): HTMLLIElement | null => {
  const item = findCheckItem(target);
  if (item === null) return null;

  const rect = item.getBoundingClientRect();
  const edge = item.dir === 'rtl' ? rect.right : rect.left;
  return Math.abs(clientX - edge) < LEXICAL_TOUCH_CLICK_AREA_PADDING
    ? item
    : null;
};
