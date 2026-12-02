import { describe, expect, it } from 'vitest';
import { $createToggleNode } from '../../nodes/ToggleNode';
import { $createToggleBodyNode } from '../../nodes/ToggleBodyNode';
import { isToggleHeader } from '../isToggleHeader';
import {
  makeEditor,
  paragraph,
  setRootChildren,
} from '../../plugins/__tests__/support/editorBlockFixtures';
import { $textNodeOf } from '../../plugins/__tests__/support/listFixtures';

const editorWithToggle = () => {
  const editor = makeEditor();
  setRootChildren(editor, () => [
    paragraph('outside'),
    $createToggleNode().append(
      paragraph('header'),
      $createToggleBodyNode().append(paragraph('body')),
    ),
  ]);
  return editor;
};

describe('isToggleHeader', () => {
  it.each([
    ['header', true],
    ['body', false],
    ['outside', false],
  ])(
    'says for text in the %s paragraph whether it is in a toggle header: %s',
    (text, expected) => {
      editorWithToggle().read('latest', () => {
        expect(isToggleHeader($textNodeOf(text))).toBe(expected);
      });
    },
  );
});
