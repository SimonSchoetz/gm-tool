import { describe, expect, it } from 'vitest';
import { $isElementNode } from 'lexical';
import { $isListItemNode } from '@lexical/list';
import { list } from '../listFixtures';
import { makeEditor, setRootChildren } from '../toggleFixtures';

// The items of the one list that holds text, as `<text> <depth> <checked>` in document order.
const itemsOf = (editor: ReturnType<typeof makeEditor>): string[] =>
  editor.read('latest', () => {
    const items: string[] = [];
    for (const [, node] of editor.getEditorState()._nodeMap) {
      if (!$isListItemNode(node)) continue;
      const first = node.getFirstChild();
      if (first === null || $isElementNode(first)) continue;
      items.push(
        `${first.getTextContent()} ${node.getIndent()} ${String(node.getChecked() ?? 'unchecked-state-absent')}`,
      );
    }
    return items.sort();
  });

describe('list', () => {
  it('builds a nested list with each item at the depth of its spec, a check item checked only where its spec says', () => {
    const editor = makeEditor();
    setRootChildren(editor, () => [
      list('check', [
        { text: 'a', children: [{ text: 'a1', children: [{ text: 'a1i' }] }] },
        { text: 'b', checked: true },
      ]),
    ]);

    expect(itemsOf(editor)).toEqual([
      'a 0 false',
      'a1 1 false',
      'a1i 2 false',
      'b 0 true',
    ]);
  });

  it('gives the items of a list that is no check list no checked state', () => {
    const editor = makeEditor();
    setRootChildren(editor, () => [
      list('bullet', [{ text: 'c', checked: true }]),
    ]);

    expect(itemsOf(editor)).toEqual(['c 0 unchecked-state-absent']);
  });
});
