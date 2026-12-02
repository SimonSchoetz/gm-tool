import { describe, expect, it } from 'vitest';
import { $getNodeByKey } from 'lexical';
import { isInsideDragged } from '../isInsideDragged';
import { keyOf, makeEditor, toggle } from './support/editorFixtures';
import { paragraph } from '../../../__tests__/support/editorBlockFixtures';
import { list } from '../../../__tests__/support/listFixtures';

const document = () =>
  makeEditor(() => [
    toggle('T', [paragraph('x')]),
    list('bullet', [{ text: 'a', children: [{ text: 'a1' }] }, { text: 'b' }]),
  ]);

describe('isInsideDragged', () => {
  it.each([
    ['a block in the dragged toggle', 'T', 'x', true],
    ['a sub-item of the dragged item', 'a', 'a1', true],
    ['the item after the dragged one', 'a', 'b', false],
    ['the parent of the dragged item', 'a1', 'a', false],
    ['a block beside the dragged toggle', 'T', 'b', false],
  ])(
    'says for %s (dragging %s over %s) that the target is inside: %s',
    (_case, dragged, target, expected) => {
      const editor = document();
      const draggedKey = keyOf(editor, dragged);
      const targetKey = keyOf(editor, target);

      editor.read('latest', () => {
        const draggedNode = $getNodeByKey(draggedKey);
        const targetNode = $getNodeByKey(targetKey);
        if (draggedNode === null || targetNode === null) {
          throw new Error('node missing');
        }
        expect(isInsideDragged(draggedNode, targetNode)).toBe(expected);
      });
    },
  );
});
