import { afterEach, describe, expect, it } from 'vitest';
import { $getRoot } from 'lexical';
import { $isListNode } from '@lexical/list';
import type { LexicalEditor } from 'lexical';
import { rootListRows } from '../rootListRows';
import { makeEditor } from './support/editorFixtures';
import {
  removeRenderedEditors,
  renderedEditor,
} from './support/renderedEditor';
import { list } from '../../../__tests__/support/listFixtures';

afterEach(removeRenderedEditors);

const oneItem = () => [list('bullet', [{ text: 'a' }])];

const rowsOfFirstList = (editor: LexicalEditor) =>
  editor.read('latest', () => {
    const block = $getRoot().getFirstChild();
    if (!$isListNode(block)) throw new Error('not a list');
    return { key: block.getKey(), rows: rootListRows(editor, block, []) };
  });

describe('rootListRows', () => {
  it('reads the list’s indentation step and margins from the list’s own element', () => {
    const editor = renderedEditor(oneItem);
    const key = editor.read('latest', () =>
      $getRoot().getFirstChild()?.getKey(),
    );
    const element = editor.getElementByKey(key ?? '');
    if (element === null) throw new Error('list not rendered');
    element.style.paddingLeft = '24px';
    element.style.marginTop = '2px';
    element.style.marginBottom = '10px';

    const { rows } = rowsOfFirstList(editor);

    expect(rows[0].list).toMatchObject({
      step: 24,
      rootKey: key,
      rootElement: element,
      rootMarginTop: 2,
      rootMarginBottom: 10,
    });
  });

  it('returns no rows for a list that is not rendered', () => {
    expect(rowsOfFirstList(makeEditor(oneItem)).rows).toEqual([]);
  });
});
