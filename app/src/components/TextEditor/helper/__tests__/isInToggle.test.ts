import { describe, expect, it } from 'vitest';
import { $createToggleNode } from '../../nodes/ToggleNode';
import { $createToggleBodyNode } from '../../nodes/ToggleBodyNode';
import { isInToggle } from '../isInToggle';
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

describe('isInToggle', () => {
  it.each([
    ['header', true],
    ['body', false],
    ['outside', false],
  ])('reads the text of the %s paragraph as %s', (text, expected) => {
    editorWithToggle().read('latest', () => {
      expect(isInToggle($textNodeOf(text))).toBe(expected);
    });
  });
});
