import { $createTextNode, type LexicalNode } from 'lexical';
import {
  $createListItemNode,
  $createListNode,
  type ListItemNode,
  type ListNode,
  type ListType,
} from '@lexical/list';

export type ItemSpec = {
  text: string;
  checked?: boolean;
  children?: readonly ItemSpec[];
};

// A list item that holds the text and nothing else.
const listItem = (text: string): ListItemNode =>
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
