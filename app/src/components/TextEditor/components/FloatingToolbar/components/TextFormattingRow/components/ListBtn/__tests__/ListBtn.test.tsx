import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { $getRoot, type LexicalNode } from 'lexical';
import { $createListNode } from '@lexical/list';
import { ListPlugin } from '@lexical/react/LexicalListPlugin';
import { ListIcon } from 'lucide-react';
import { ListItemTypePlugin } from '../../../../../../../plugins/ListItemTypePlugin';
import { paragraph } from '../../../../../../../plugins/__tests__/support/editorBlockFixtures';
import {
  mountEditor,
  updateEditor,
} from '../../../../../../../plugins/__tests__/support/mountEditor';
import {
  $selectTexts,
  list,
  listItem,
  listOutlineOfRoot,
  nestingWrapper,
} from '../../../../../../../plugins/__tests__/support/listFixtures';
import { ListBtn } from '../ListBtn';

const pressBulletOn = async (
  blocks: () => LexicalNode[],
  from: string,
  to: string,
): Promise<string[]> => {
  const editor = mountEditor(
    <>
      <ListPlugin />
      <ListItemTypePlugin />
      <ListBtn label='Bullet list' listType='bullet' icon={ListIcon} />
    </>,
  );
  updateEditor(editor, () => {
    $getRoot()
      .clear()
      .append(...blocks());
  });
  updateEditor(editor, () => {
    $selectTexts(from, to);
  });
  await userEvent
    .setup()
    .click(screen.getByRole('button', { name: 'Bullet list' }));
  return listOutlineOfRoot(editor);
};

describe('ListBtn', () => {
  it('converts a selection of items of different types, even when its first item already has the button’s type', async () => {
    const outline = await pressBulletOn(
      () => [list('bullet', [{ text: 'a' }]), list('number', [{ text: 'b' }])],
      'a',
      'b',
    );

    expect(outline).toEqual(['bullet(a,b)']);
  });

  it('converts a selection that covers more than list items, even from an item of its type', async () => {
    const outline = await pressBulletOn(
      () => [list('bullet', [{ text: 'a' }]), paragraph('p')],
      'a',
      'p',
    );

    expect(outline).toEqual(['bullet(a,p)']);
  });

  it('turns the whole list into paragraphs when every selected item already has its type, a nested one under a list of another type included', async () => {
    const outline = await pressBulletOn(
      () => [
        $createListNode('number').append(
          listItem('p'),
          nestingWrapper('bullet', [{ text: 'a' }]),
        ),
      ],
      'a',
      'a',
    );

    expect(outline).toEqual(['p', 'a']);
  });
});
