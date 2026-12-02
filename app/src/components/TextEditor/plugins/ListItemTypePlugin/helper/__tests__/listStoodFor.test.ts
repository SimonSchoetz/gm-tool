import { describe, expect, it } from 'vitest';
import { $createListItemNode, $createListNode } from '@lexical/list';
import { listStoodFor } from '../listStoodFor';
import {
  inEditor,
  makeEditor,
  paragraph,
} from '../../../__tests__/support/editorBlockFixtures';
import { listItem } from '../../../__tests__/support/listFixtures';

describe('listStoodFor', () => {
  it('reads a list as itself, a nesting wrapper as its sub-list and anything else as none', () => {
    const result = inEditor(makeEditor(), () => {
      const top = $createListNode('bullet');
      const sub = $createListNode('number');
      const wrapper = $createListItemNode().append(sub);
      return [
        listStoodFor(top)?.is(top),
        listStoodFor(wrapper)?.is(sub),
        listStoodFor(listItem('a')),
        listStoodFor(paragraph('p')),
        listStoodFor(null),
      ];
    });

    expect(result).toEqual([true, true, null, null, null]);
  });
});
