import type { NodeKey } from 'lexical';

// Where a drop lands relative to the block or list it is placed beside.
export type DropPlacement = 'before' | 'after';

// What a list item's row knows of its list: the item's depth, the width of one level of indentation (the computed padding of the root list), and the root list it belongs to (the list that stands directly in the root or in a toggle body), whose margins open the gaps before and after the whole list.
export type ListRowInfo = {
  depth: number;
  step: number;
  rootKey: NodeKey;
  rootElement: HTMLElement;
  rootMarginTop: number;
  rootMarginBottom: number;
};

// One block the pointer can pick up or drop beside, with the layout the resolvers read: client coordinates of its rectangle and its computed margins. A toggle is one row whose `top` and `bottom` are its header's, and whose key is the toggle's, so the row moves the toggle with its body; a list item is one row whose key is the item's, so the row moves the item with its sub-items. `unitBottom` is the bottom of the whole unit and `endElement` the element that ends it: the toggle, or the last nesting wrapper that holds an item's sub-items; the element of every other row.
export type BlockRow = {
  key: NodeKey;
  element: HTMLElement;
  endElement: HTMLElement;
  top: number;
  bottom: number;
  unitBottom: number;
  // The left edge of the row's text, and of its marker column for a list item: `left` less the list's step.
  left: number;
  markerLeft: number;
  marginTop: number;
  marginBottom: number;
  // The keys of the units that enclose the row, outermost first: the toggles whose open bodies enclose it, then, for a list item, its parent items.
  ancestry: readonly NodeKey[];
  // Whether the row may land inside a list: a paragraph or a list item.
  canJoinList: boolean;
  list: ListRowInfo | null;
};

// The root list of a list item: the list that stands directly in the root or in a toggle body, whose element's padding is the width of one level of indentation for every list inside it.
export type RootList = {
  key: NodeKey;
  element: HTMLElement;
  step: number;
  marginTop: number;
  marginBottom: number;
};
