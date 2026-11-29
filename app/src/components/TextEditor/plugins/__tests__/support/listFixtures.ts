import { $createTextNode, type LexicalNode } from 'lexical';
import {
  $createListItemNode,
  $createListNode,
  type ListItemNode,
  type ListType,
} from '@lexical/list';

export type ItemSpec = {
  text: string;
  checked?: boolean;
  children?: readonly ItemSpec[];
};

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
