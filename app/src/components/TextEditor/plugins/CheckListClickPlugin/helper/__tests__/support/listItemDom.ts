import { vi } from 'vitest';

// A list item inside a list element marked with its type, as Lexical renders a list. jsdom lays nothing out, so `left` and `right` are the edges the item reports.
export const listItemAt = (
  listType: 'bullet' | 'number' | 'check',
  { left, right }: { left: number; right: number },
): HTMLLIElement => {
  const list = document.createElement(listType === 'number' ? 'ol' : 'ul');
  Object.assign(list, { __lexicalListType: listType });
  const item = document.createElement('li');
  list.append(item);
  vi.spyOn(item, 'getBoundingClientRect').mockReturnValue({
    left,
    right,
  } as DOMRect);
  return item;
};
