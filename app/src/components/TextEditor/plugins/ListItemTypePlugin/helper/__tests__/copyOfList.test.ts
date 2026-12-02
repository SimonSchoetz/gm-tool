import { describe, expect, it } from 'vitest';
import { $createListNode } from '@lexical/list';
import { copyOfList } from '../copyOfList';
import {
  inEditor,
  makeEditor,
} from '../../../__tests__/support/editorBlockFixtures';
import { listItem } from '../../../__tests__/support/listFixtures';

describe('copyOfList', () => {
  it('makes an empty list of the type that keeps the format and counts from 1', () => {
    const copy = inEditor(makeEditor(), () => {
      const source = $createListNode('number', 4).append(listItem('a'));
      source.setFormat('center');
      const made = copyOfList(source, 'check');
      return [
        made.getListType(),
        made.getStart(),
        made.getFormatType(),
        made.getChildrenSize(),
      ];
    });

    expect(copy).toEqual(['check', 1, 'center', 0]);
  });
});
