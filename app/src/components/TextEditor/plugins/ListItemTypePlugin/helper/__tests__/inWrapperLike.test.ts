import { describe, expect, it } from 'vitest';
import { $createListItemNode, $createListNode } from '@lexical/list';
import { inWrapperLike } from '../inWrapperLike';
import {
  inEditor,
  makeEditor,
} from '../../../__tests__/support/editorBlockFixtures';

describe('inWrapperLike', () => {
  it('leaves a list at the top level as it is', () => {
    const isSame = inEditor(makeEditor(), () => {
      const listNode = $createListNode('bullet');
      return inWrapperLike(listNode, null).is(listNode);
    });

    expect(isSame).toBe(true);
  });

  it('puts a nested list in a new wrapper, leaving the given wrapper as it was', () => {
    const result = inEditor(makeEditor(), () => {
      const wrapper = $createListItemNode().append($createListNode('bullet'));
      const listNode = $createListNode('number');
      const stand = inWrapperLike(listNode, wrapper);
      return [
        stand.is(wrapper),
        listNode.getParentOrThrow().is(stand),
        wrapper.getChildrenSize(),
      ];
    });

    expect(result).toEqual([false, true, 1]);
  });
});
