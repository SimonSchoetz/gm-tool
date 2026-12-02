import { afterEach, describe, expect, it } from 'vitest';
import { $getNodeByKey, $getRoot } from 'lexical';
import type { LexicalEditor } from 'lexical';
import { rowsOf } from '../rowsOf';
import { keyOf, makeEditor, toggle } from './support/editorFixtures';
import {
  removeRenderedEditors,
  renderedEditor,
} from './support/renderedEditor';
import { paragraph } from '../../../__tests__/support/editorBlockFixtures';
import { list } from '../../../__tests__/support/listFixtures';

afterEach(removeRenderedEditors);

const rootRows = (editor: LexicalEditor) =>
  editor.read('latest', () => rowsOf(editor, $getRoot(), ['around']));

const textsOf = (editor: LexicalEditor, keys: string[]) =>
  editor.read('latest', () =>
    keys.map((key) => $getNodeByKey(key)?.getTextContent()),
  );

describe('rowsOf', () => {
  it('returns the blocks’ rows in document order, a list as its items, each enclosed as the container is', () => {
    const editor = renderedEditor(() => [
      paragraph('p'),
      list('bullet', [{ text: 'i' }]),
    ]);

    const rows = rootRows(editor);

    expect(
      textsOf(
        editor,
        rows.map(({ key }) => key),
      ),
    ).toEqual(['p', 'i']);
    expect(rows.map(({ ancestry }) => ancestry)).toEqual([
      ['around'],
      ['around'],
    ]);
  });

  it('follows an open toggle’s row with its body blocks, enclosed by the toggle, and lets only a paragraph join a list', () => {
    const editor = renderedEditor(() => [toggle('T', [paragraph('x')])]);
    const toggleKey = keyOf(editor, 'T');

    const rows = rootRows(editor);

    expect(rows.map(({ ancestry }) => ancestry)).toEqual([
      ['around'],
      ['around', toggleKey],
    ]);
    expect(rows.map(({ canJoinList }) => canJoinList)).toEqual([false, true]);
  });

  it('leaves out the body blocks of a collapsed toggle', () => {
    const editor = renderedEditor(() => [toggle('T', [paragraph('x')], true)]);

    expect(rootRows(editor)).toHaveLength(1);
  });

  it('returns no row for a block that is not rendered', () => {
    expect(rootRows(makeEditor(() => [paragraph('p')]))).toEqual([]);
  });
});
