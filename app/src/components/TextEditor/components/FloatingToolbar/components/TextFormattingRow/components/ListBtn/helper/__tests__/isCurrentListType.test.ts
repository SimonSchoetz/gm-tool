import { describe, expect, it } from 'vitest';
import { $getSelection, $isRangeSelection, type LexicalNode } from 'lexical';
import { $createListNode, type ListType } from '@lexical/list';
import { isCurrentListType } from '../isCurrentListType';
import {
  makeEditor,
  paragraph,
  setRootChildren,
} from '../../../../../../../../plugins/__tests__/support/editorBlockFixtures';
import {
  $selectTexts,
  list,
  listItem,
  nestingWrapper,
} from '../../../../../../../../plugins/__tests__/support/listFixtures';

const isActiveFor = (
  blocks: () => LexicalNode[],
  listType: ListType,
  from: string,
  to: string,
): boolean => {
  const editor = makeEditor();
  setRootChildren(editor, blocks);
  let isActive = false;
  editor.update(
    () => {
      $selectTexts(from, to);
      const selection = $getSelection();
      if (!$isRangeSelection(selection)) throw new Error('no range');
      isActive = isCurrentListType(selection, listType);
    },
    { discrete: true },
  );
  return isActive;
};

describe('isCurrentListType', () => {
  it('is false for a selection that covers more than list items', () => {
    expect(
      isActiveFor(
        () => [list('bullet', [{ text: 'a' }]), paragraph('p')],
        'bullet',
        'a',
        'p',
      ),
    ).toBe(false);
  });

  it('is true where every selected item is in a list of the type', () => {
    expect(
      isActiveFor(
        () => [list('bullet', [{ text: 'a' }, { text: 'b' }])],
        'bullet',
        'a',
        'b',
      ),
    ).toBe(true);
  });

  it('is false where one selected item is in a list of another type', () => {
    expect(
      isActiveFor(
        () => [
          list('bullet', [{ text: 'a' }]),
          list('number', [{ text: 'b' }]),
        ],
        'bullet',
        'a',
        'b',
      ),
    ).toBe(false);
  });

  it('reads a nested item by its own list, not the list at the root', () => {
    expect(
      isActiveFor(
        () => [
          $createListNode('number').append(
            listItem('p'),
            nestingWrapper('bullet', [{ text: 'a' }]),
          ),
        ],
        'bullet',
        'a',
        'a',
      ),
    ).toBe(true);
  });
});
