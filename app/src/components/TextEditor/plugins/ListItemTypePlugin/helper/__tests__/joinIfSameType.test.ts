import { describe, expect, it } from 'vitest';
import { $getRoot, type LexicalNode } from 'lexical';
import { joinIfSameType } from '../joinIfSameType';
import {
  makeEditor,
  paragraph,
  setRootChildren,
} from '../../../__tests__/support/editorBlockFixtures';
import {
  list,
  listOutlineOfRoot,
} from '../../../__tests__/support/listFixtures';

const joinedFirstTwo = (build: () => LexicalNode[]): string[] => {
  const editor = makeEditor();
  setRootChildren(editor, build);
  editor.update(
    () => {
      const [first, second] = $getRoot().getChildren();
      joinIfSameType(first, second);
    },
    { discrete: true },
  );
  return listOutlineOfRoot(editor);
};

describe('joinIfSameType', () => {
  it('joins two lists of one type into the first', () => {
    expect(
      joinedFirstTwo(() => [
        list('bullet', [{ text: 'a' }]),
        list('bullet', [{ text: 'b' }]),
      ]),
    ).toEqual(['bullet(a,b)']);
  });

  it('leaves two lists of different types apart', () => {
    expect(
      joinedFirstTwo(() => [
        list('bullet', [{ text: 'a' }]),
        list('number', [{ text: 'b' }]),
      ]),
    ).toEqual(['bullet(a)', 'number(b)']);
  });

  it('leaves a list and a block that is no list apart', () => {
    expect(
      joinedFirstTwo(() => [list('bullet', [{ text: 'a' }]), paragraph('p')]),
    ).toEqual(['bullet(a)', 'p']);
  });
});
