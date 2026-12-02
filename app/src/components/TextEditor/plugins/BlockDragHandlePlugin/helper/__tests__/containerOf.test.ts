import { describe, expect, it } from 'vitest';
import { $getNodeByKey, $getRoot } from 'lexical';
import { $isToggleBodyNode } from '../../../../nodes/ToggleBodyNode';
import { containerOf } from '../containerOf';
import { keyOf, makeEditor, toggle } from './support/editorFixtures';
import { paragraph } from '../../../__tests__/support/editorBlockFixtures';
import { list } from '../../../__tests__/support/listFixtures';

const nestedList = () =>
  list('bullet', [{ text: 'a', children: [{ text: 'a1' }] }]);

describe('containerOf', () => {
  it('reads a nested list item outside every toggle as standing in the root', () => {
    const editor = makeEditor(() => [nestedList()]);
    const key = keyOf(editor, 'a1');

    editor.read('latest', () => {
      const node = $getNodeByKey(key);
      expect(node && containerOf(node)?.is($getRoot())).toBe(true);
    });
  });

  it.each(['p', 'a1'])(
    'reads %s inside a toggle’s body as standing in that body',
    (text) => {
      const editor = makeEditor(() => [
        toggle('T', [paragraph('p'), nestedList()]),
      ]);
      const key = keyOf(editor, text);

      editor.read('latest', () => {
        const node = $getNodeByKey(key);
        expect($isToggleBodyNode(node && containerOf(node))).toBe(true);
      });
    },
  );
});
