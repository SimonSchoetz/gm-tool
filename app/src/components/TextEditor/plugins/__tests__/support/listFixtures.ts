import {
  $createRangeSelection,
  $createTextNode,
  $getRoot,
  $isElementNode,
  $isTextNode,
  $setSelection,
  type LexicalEditor,
  type LexicalNode,
  type TextNode,
} from 'lexical';
import {
  $createListItemNode,
  $createListNode,
  $isListItemNode,
  $isListNode,
  type ListItemNode,
  type ListNode,
  type ListType,
} from '@lexical/list';

export type ItemSpec = {
  text: string;
  checked?: boolean;
  children?: readonly ItemSpec[];
};

// A list item as text: its text, marked ✓ or ☐ in a check list, or, for a nesting wrapper, its list in brackets.
const itemOutline = (item: LexicalNode): string => {
  if (!$isListItemNode(item)) throw new Error('A list holds only list items');
  const first = item.getFirstChild();
  if ($isListNode(first)) return `[${blockOutline(first)}]`;
  const checked = item.getChecked() ?? null;
  const mark = checked === null ? '' : checked ? '✓' : '☐';
  return `${mark}${item.getTextContent()}`;
};

// A block as text: a list as `style(items)`, its start number after `@` where it is not 1, any other block by its text.
const blockOutline = (block: LexicalNode): string => {
  if (!$isListNode(block)) return block.getTextContent();
  const start = block.getStart() === 1 ? '' : `@${String(block.getStart())}`;
  return `${block.getListType()}${start}(${block.getChildren().map(itemOutline).join(',')})`;
};

// The root's blocks as text, lists with their style, nesting and check marks.
export const listOutlineOfRoot = (editor: LexicalEditor): string[] =>
  editor.read(() => $getRoot().getChildren().map(blockOutline));

const findText = (node: LexicalNode, text: string): TextNode | null => {
  if ($isTextNode(node)) return node.getTextContent() === text ? node : null;
  if (!$isElementNode(node)) return null;
  for (const child of node.getChildren()) {
    const found = findText(child, text);
    if (found !== null) return found;
  }
  return null;
};

// The text node holding exactly the text, anywhere in the document.
export const $textNodeOf = (text: string): TextNode => {
  const node = findText($getRoot(), text);
  if (node === null) throw new Error(`no text ${text}`);
  return node;
};

// The list item whose own text is the text.
export const $itemOf = (text: string): ListItemNode => {
  const item = $textNodeOf(text).getParent();
  if (!$isListItemNode(item)) throw new Error(`${text} is not in a list item`);
  return item;
};

// Selects from the start of the text `from` to the end of the text `to`, or places the caret at the end of `from` where `to` is left out.
export const $selectTexts = (from: string, to?: string): void => {
  if (to === undefined) {
    $textNodeOf(from).selectEnd();
    return;
  }
  const start = $textNodeOf(from);
  const end = $textNodeOf(to);
  const selection = $createRangeSelection();
  selection.anchor.set(start.getKey(), 0, 'text');
  selection.focus.set(end.getKey(), end.getTextContentSize(), 'text');
  $setSelection(selection);
};

// A list item that holds the text and nothing else.
export const listItem = (text: string): ListItemNode =>
  $createListItemNode().append($createTextNode(text));

// The list item Lexical makes to hold a sub-list, holding a list of the style with the items.
export const nestingWrapper = (
  style: ListType,
  specs: readonly ItemSpec[],
): ListItemNode => $createListItemNode().append(list(style, specs));

// A bullet list whose item `a` has its sub-items in two consecutive wrappers of different styles, as changing the type of one of them leaves them.
export const listWithSplitSubItems = (): ListNode =>
  $createListNode('bullet').append(
    listItem('a'),
    nestingWrapper('bullet', [{ text: 'a1' }]),
    nestingWrapper('number', [{ text: 'a2' }]),
    listItem('b'),
  );

// A list of the style whose items are built flat and then indented to the depth their spec sits at, as the editor builds a nested list when the user indents.
export const list = (
  style: ListType,
  specs: readonly ItemSpec[],
): LexicalNode => {
  const root = $createListNode(style);
  const flat: { item: ListItemNode; depth: number }[] = [];
  const collect = (level: readonly ItemSpec[], depth: number) => {
    level.forEach((spec) => {
      // Lexical drops the checked state of an item outside a check list.
      const item = $createListItemNode(spec.checked === true);
      item.append($createTextNode(spec.text));
      flat.push({ item, depth });
      collect(spec.children ?? [], depth + 1);
    });
  };
  collect(specs, 0);
  root.append(...flat.map(({ item }) => item));
  flat.forEach(({ item, depth }) => {
    item.setIndent(depth);
  });
  return root;
};
