import { describe, expect, it } from 'vitest';
import { $getRoot, type LexicalNode } from 'lexical';
import { $isListItemNode, $isListNode } from '@lexical/list';
import { list, listWithSplitSubItems } from '../listFixtures';
import { makeEditor, setRootChildren } from '../editorBlockFixtures';

// Every item under the node that holds text, as `<text> <depth> <checked>`, in document order: a nesting wrapper's sub-list is read where the wrapper stands.
const itemLines = (node: LexicalNode): string[] => {
  if ($isListNode(node)) return node.getChildren().flatMap(itemLines);
  if (!$isListItemNode(node)) return [];
  const first = node.getFirstChild();
  if ($isListNode(first)) return itemLines(first);
  return [
    `${node.getTextContent()} ${node.getIndent()} ${String(node.getChecked() ?? null)}`,
  ];
};

describe('list', () => {
  it('builds the items in the order and at the depth of their specs, a check item checked only where its spec says', () => {
    const editor = makeEditor();
    setRootChildren(editor, () => [
      list('check', [
        { text: 'a', children: [{ text: 'a1', children: [{ text: 'a1i' }] }] },
        { text: 'b', checked: true },
      ]),
    ]);

    const items = editor.read('latest', () =>
      $getRoot().getChildren().flatMap(itemLines),
    );

    expect(items).toEqual([
      'a 0 false',
      'a1 1 false',
      'a1i 2 false',
      'b 0 true',
    ]);
  });

  it('makes a list of the style it is asked for', () => {
    const editor = makeEditor();
    setRootChildren(editor, () => [
      list('bullet', [{ text: 'c' }]),
      list('number', [{ text: 'd' }]),
    ]);

    const styles = editor.read('latest', () =>
      $getRoot()
        .getChildren()
        .map((node) => ($isListNode(node) ? node.getListType() : null)),
    );

    expect(styles).toEqual(['bullet', 'number']);
  });
});

describe('listWithSplitSubItems', () => {
  it('holds two items around two consecutive wrappers, the first a bullet list and the second a numbered one', () => {
    const editor = makeEditor();
    setRootChildren(editor, () => [listWithSplitSubItems()]);

    const children = editor.read('latest', () => {
      const root = $getRoot().getFirstChildOrThrow();
      if (!$isListNode(root)) throw new Error('no list');
      return root.getChildren().map((item) => {
        if (!$isListItemNode(item)) throw new Error('not an item');
        const first = item.getFirstChild();
        return $isListNode(first)
          ? `${first.getListType()}:${first.getTextContent()}`
          : item.getTextContent();
      });
    });

    expect(children).toEqual(['a', 'bullet:a1', 'number:a2', 'b']);
  });
});
