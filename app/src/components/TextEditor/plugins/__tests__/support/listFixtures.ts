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

const itemsOutline = (listNode: ListNode): string =>
  listNode
    .getChildren()
    .map((item) => {
      if (!$isListItemNode(item)) {
        throw new Error('A list holds only list items');
      }
      const nested = item.getFirstChild();
      if ($isListNode(nested)) {
        // A sub-list of its parent's style that counts from 1 is written by its items alone.
        const isLikeParent =
          nested.getListType() === listNode.getListType() &&
          nested.getStart() === 1;
        return `[${isLikeParent ? itemsOutline(nested) : listOutline(nested)}]`;
      }
      const checked = item.getChecked() ?? null;
      const mark = checked === null ? '' : checked ? '✓' : '☐';
      return `${mark}${item.getTextContent() || '(empty)'}`;
    })
    .join(',')
    // A nesting wrapper's sub-list is written inside the brackets that follow its parent item.
    .replaceAll(',[', '[');

// A list as `style(items)`, its start number after `@` where it is not 1, an item's sub-items following it in brackets and a check item carrying ✓ or ☐.
export const listOutline = (listNode: ListNode): string => {
  const start =
    listNode.getStart() === 1 ? '' : `@${String(listNode.getStart())}`;
  return `${listNode.getListType()}${start}(${itemsOutline(listNode)})`;
};

// The root's blocks as text, a list as `listOutline` writes it and any other block by its text.
export const listOutlineOfRoot = (editor: LexicalEditor): string[] =>
  editor.read(() =>
    $getRoot()
      .getChildren()
      .map((block) =>
        $isListNode(block) ? listOutline(block) : block.getTextContent(),
      ),
  );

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

export const listItem = (text: string): ListItemNode =>
  $createListItemNode().append($createTextNode(text));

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
