import { describe, expect, it } from 'vitest';
import { $getRoot, $isElementNode, type LexicalNode } from 'lexical';
import { $createListNode, type ListType } from '@lexical/list';
import { setItemType } from '../setItemType';
import {
  makeEditor,
  paragraph,
  setRootChildren,
} from '../../../__tests__/support/editorBlockFixtures';
import {
  $itemOf,
  list,
  listItem,
  listOutlineOfRoot,
  listWithSplitSubItems,
  nestingWrapper,
} from '../../../__tests__/support/listFixtures';

const retyped = (
  build: () => LexicalNode[],
  text: string,
  type: ListType,
): string[] => {
  const editor = makeEditor();
  setRootChildren(editor, build);
  editor.update(
    () => {
      setItemType($itemOf(text), type);
    },
    { discrete: true },
  );
  return listOutlineOfRoot(editor);
};

const numberedFromThree = (...texts: string[]) =>
  $createListNode('number', 3).append(...texts.map(listItem));

describe('setItemType', () => {
  it('splits the list around an item in the middle, the run after it counting from 1', () => {
    expect(
      retyped(() => [numberedFromThree('a', 'b', 'c')], 'b', 'bullet'),
    ).toEqual(['number@3(a)', 'bullet(b)', 'number(c)']);
  });

  it('makes no empty list before a first item or after a last one', () => {
    const two = () => [list('bullet', [{ text: 'a' }, { text: 'b' }])];

    expect(retyped(two, 'a', 'number')).toEqual(['number(a)', 'bullet(b)']);
    expect(retyped(two, 'b', 'number')).toEqual(['bullet(a)', 'number(b)']);
  });

  it('gives the only item of a list its new type, counting from 1', () => {
    expect(retyped(() => [numberedFromThree('a')], 'a', 'check')).toEqual([
      'check(☐a)',
    ]);
  });

  it('leaves the list of an item that already has the type as it was', () => {
    expect(retyped(() => [numberedFromThree('a', 'b')], 'a', 'number')).toEqual(
      ['number@3(a,b)'],
    );
  });

  it('joins an item given the type of the lists on both sides back into one list', () => {
    expect(
      retyped(
        () => [
          list('bullet', [{ text: 'a' }]),
          list('number', [{ text: 'b' }]),
          list('bullet', [{ text: 'c' }]),
        ],
        'b',
        'bullet',
      ),
    ).toEqual(['bullet(a,b,c)']);
  });

  it('takes an item’s sub-items along, each keeping its own type', () => {
    expect(retyped(() => [listWithSplitSubItems()], 'a', 'check')).toEqual([
      'check(☐a[bullet(a1)][number(a2)])',
      'bullet(b)',
    ]);
  });

  it('splits a nested list into consecutive wrappers around a changed item', () => {
    expect(
      retyped(
        () => [
          list('bullet', [
            {
              text: 'p',
              children: [{ text: 'a' }, { text: 'b' }, { text: 'c' }],
            },
            { text: 'q' },
          ]),
        ],
        'b',
        'number',
      ),
    ).toEqual(['bullet(p[a][number(b)][c],q)']);
  });

  it('splits a nested list around its first item without touching the parent item before it', () => {
    expect(
      retyped(
        () => [
          list('bullet', [
            { text: 'p', children: [{ text: 'a' }, { text: 'b' }] },
          ]),
        ],
        'a',
        'number',
      ),
    ).toEqual(['bullet(p[number(a)][b])']);
  });

  it('joins a nested item given the type of the wrapper before it into that wrapper', () => {
    expect(
      retyped(
        () => [
          $createListNode('bullet').append(
            listItem('p'),
            nestingWrapper('number', [{ text: 'x' }]),
            nestingWrapper('bullet', [{ text: 'a' }, { text: 'b' }]),
          ),
        ],
        'a',
        'number',
      ),
    ).toEqual(['bullet(p[number(x,a)][b])']);
  });

  it('joins a nested item given the type of the wrapper after it into one list', () => {
    expect(
      retyped(
        () => [
          $createListNode('bullet').append(
            listItem('p'),
            nestingWrapper('bullet', [{ text: 'a' }]),
            nestingWrapper('number', [{ text: 'y' }]),
          ),
        ],
        'a',
        'number',
      ),
    ).toEqual(['bullet(p[number(a,y)])']);
  });

  it('keeps the one wrapper of sub-items with its item and leaves the item after it behind', () => {
    expect(
      retyped(
        () => [
          list('bullet', [
            { text: 'a', children: [{ text: 'a1' }] },
            { text: 'b' },
          ]),
        ],
        'a',
        'number',
      ),
    ).toEqual(['number(a[bullet(a1)])', 'bullet(b)']);
  });

  it('refuses an item that no list holds', () => {
    const editor = makeEditor();
    setRootChildren(editor, () => [paragraph('p')]);

    expect(() => {
      editor.update(
        () => {
          const item = listItem('a');
          const holder = $getRoot().getFirstChildOrThrow();
          if (!$isElementNode(holder)) throw new Error('not an element');
          holder.append(item);
          setItemType(item, 'number');
        },
        { discrete: true },
      );
    }).toThrow(/^A list item must have a list as its parent$/);
  });

  it('drops the check mark of an item that leaves a check list and keeps the others', () => {
    expect(
      retyped(
        () => [
          list('check', [
            { text: 'a', checked: true },
            { text: 'b', checked: true },
          ]),
        ],
        'a',
        'bullet',
      ),
    ).toEqual(['bullet(a)', 'check(✓b)']);
  });
});
