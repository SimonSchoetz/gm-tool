import { describe, expect, it } from 'vitest';
import { $getNodeByKey } from 'lexical';
import type { LexicalEditor } from 'lexical';
import type { DropPlacement } from '../../types/blockRow.type';
import { relocate } from '../relocate';
import { keyOf, makeEditor, outlineOf } from './support/editorFixtures';
import { paragraph } from '../../../__tests__/support/editorBlockFixtures';
import { list } from '../../../__tests__/support/listFixtures';

const document = () =>
  makeEditor(() => [
    paragraph('p'),
    paragraph('q'),
    list('bullet', [{ text: 'a' }, { text: 'b' }]),
    paragraph('r'),
  ]);

const place = (
  editor: LexicalEditor,
  dragged: string,
  target: string,
  placement: DropPlacement,
  depth: number | null,
): void => {
  const draggedKey = keyOf(editor, dragged);
  const targetKey = keyOf(editor, target);
  editor.update(
    () => {
      const draggedNode = $getNodeByKey(draggedKey);
      const targetNode = $getNodeByKey(targetKey);
      if (draggedNode === null || targetNode === null) {
        throw new Error('node missing');
      }
      relocate(draggedNode, targetNode, placement, depth);
    },
    { discrete: true },
  );
};

describe('relocate', () => {
  it.each([
    ['before', 'r', 'p', ['r', 'p', 'q', 'bullet(a,b)']],
    ['after', 'p', 'q', ['q', 'p', 'bullet(a,b)', 'r']],
  ] as const)(
    'puts a block %s the target outside every list',
    (placement, dragged, target, expected) => {
      const editor = document();

      place(editor, dragged, target, placement, null);

      expect(outlineOf(editor)).toEqual(expected);
    },
  );

  it.each([
    ['before', 'p', 'q'],
    ['after', 'q', 'p'],
  ] as const)(
    'writes nothing for a block already directly %s the target',
    (placement, dragged, target) => {
      const editor = document();
      let commits = 0;
      editor.registerUpdateListener(() => {
        commits += 1;
      });

      place(editor, dragged, target, placement, null);

      expect(commits).toBe(0);
    },
  );

  it('takes a paragraph into the list of the target item where a depth is given', () => {
    const editor = document();

    place(editor, 'p', 'a', 'after', 0);

    expect(outlineOf(editor)).toEqual(['q', 'bullet(a,p,b)', 'r']);
  });

  it('turns a list item that lands outside every list into a paragraph', () => {
    const editor = document();

    place(editor, 'b', 'p', 'before', null);

    expect(outlineOf(editor)).toEqual(['b', 'p', 'q', 'bullet(a)', 'r']);
  });

  it('moves nothing for a depth beside a block that is no list item', () => {
    const editor = document();

    place(editor, 'r', 'p', 'before', 0);

    expect(outlineOf(editor)).toEqual(['p', 'q', 'bullet(a,b)', 'r']);
  });
});
