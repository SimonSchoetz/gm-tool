import { afterEach, describe, expect, it } from 'vitest';
import { $getNodeByKey, $getRoot } from 'lexical';
import { $isListNode } from '@lexical/list';
import type { LexicalEditor } from 'lexical';
import type { RootList } from '../../types/blockRow.type';
import { listRows } from '../listRows';
import { keyOf, makeEditor } from './support/editorFixtures';
import {
  removeRenderedEditors,
  renderedEditor,
} from './support/renderedEditor';
import { list } from '../../../__tests__/support/listFixtures';

afterEach(removeRenderedEditors);

const nested = () => [
  list('bullet', [{ text: 'a', children: [{ text: 'a1' }] }, { text: 'b' }]),
];

const root: RootList = {
  key: 'root-list',
  element: document.createElement('ul'),
  step: 24,
  marginTop: 2,
  marginBottom: 10,
};

const rowsOfFirstList = (editor: LexicalEditor) =>
  editor.read('latest', () => {
    const block = $getRoot().getFirstChild();
    if (!$isListNode(block)) throw new Error('not a list');
    return listRows(editor, block, root, ['around']).map((row) => ({
      ...row,
      text: $getNodeByKey(row.key)?.getTextContent(),
    }));
  });

describe('listRows', () => {
  it('returns a row for each item in document order, a sub-item’s enclosed by its parent item too', () => {
    const editor = renderedEditor(nested);
    const parentKey = keyOf(editor, 'a');

    expect(
      rowsOfFirstList(editor).map(({ text, ancestry }) => [text, ancestry]),
    ).toEqual([
      ['a', ['around']],
      ['a1', ['around', parentKey]],
      ['b', ['around']],
    ]);
  });

  it('describes each item’s list by its depth and the root list it is given', () => {
    const editor = renderedEditor(nested);

    const [, sub] = rowsOfFirstList(editor);

    expect(sub.list).toEqual({
      depth: 1,
      step: root.step,
      rootKey: root.key,
      rootElement: root.element,
      rootMarginTop: root.marginTop,
      rootMarginBottom: root.marginBottom,
    });
    expect(sub.markerLeft).toBe(sub.left - root.step);
  });

  it('returns no row for an item without a rendered element', () => {
    expect(rowsOfFirstList(makeEditor(nested))).toEqual([]);
  });
});
