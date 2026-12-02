import { describe, expect, it } from 'vitest';
import {
  $getRoot,
  $getSelection,
  $isRangeSelection,
  type LexicalNode,
} from 'lexical';
import {
  $createListItemNode,
  $createListNode,
  $isListItemNode,
  $isListNode,
} from '@lexical/list';
import {
  $selectTexts,
  list,
  listItem,
  listOutlineOfRoot,
  listWithSplitSubItems,
} from '../listFixtures';
import { makeEditor, paragraph, setRootChildren } from '../editorBlockFixtures';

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

describe('listOutlineOfRoot', () => {
  it('names a sub-list’s style only where it differs from its parent list’s', () => {
    const editor = makeEditor();
    setRootChildren(editor, () => [listWithSplitSubItems()]);

    expect(listOutlineOfRoot(editor)).toEqual(['bullet(a[a1][number(a2)],b)']);
  });

  it('writes a list’s style, a start other than 1, check marks, nested lists and plain blocks', () => {
    const editor = makeEditor();
    setRootChildren(editor, () => [
      $createListNode('number', 3).append(listItem('a')),
      list('check', [{ text: 'b', checked: true, children: [{ text: 'c' }] }]),
      paragraph('p'),
    ]);

    expect(listOutlineOfRoot(editor)).toEqual([
      'number@3(a)',
      'check(✓b[☐c])',
      'p',
    ]);
  });
});

describe('listOutline', () => {
  it('names a sub-list of its parent’s style where it starts at another number', () => {
    const editor = makeEditor();
    setRootChildren(editor, () => [
      $createListNode('number').append(
        listItem('a'),
        $createListItemNode().append(
          $createListNode('number', 3).append(listItem('b')),
        ),
      ),
    ]);

    expect(listOutlineOfRoot(editor)).toEqual(['number(a[number@3(b)])']);
  });
});

describe('$selectTexts', () => {
  const selected = (from: string, to?: string) => {
    const editor = makeEditor();
    setRootChildren(editor, () => [
      list('bullet', [{ text: 'ab' }, { text: 'cd' }]),
    ]);
    let points: [string, number, string, number] | null = null;
    editor.update(
      () => {
        $selectTexts(from, to);
        const selection = $getSelection();
        if (!$isRangeSelection(selection)) throw new Error('no selection');
        points = [
          selection.anchor.getNode().getTextContent(),
          selection.anchor.offset,
          selection.focus.getNode().getTextContent(),
          selection.focus.offset,
        ];
      },
      { discrete: true },
    );
    return points;
  };

  it('selects from the start of the first text to the end of the second', () => {
    expect(selected('ab', 'cd')).toEqual(['ab', 0, 'cd', 2]);
  });

  it('places the caret at the end of a single text', () => {
    expect(selected('ab')).toEqual(['ab', 2, 'ab', 2]);
  });
});
