import { describe, expect, it } from 'vitest';
import { act, fireEvent, screen } from '@testing-library/react';
import { $getRoot, $isElementNode } from 'lexical';
import { $createToggleNode } from '../../../nodes/ToggleNode';
import { ToggleGutterPlugin } from '../ToggleGutterPlugin';
import {
  $bodyOf,
  $firstToggle,
  $selectTextOf,
  body,
  caretOf,
  paragraph,
} from '../../__tests__/support/editorBlockFixtures';
import { mountEditor, updateEditor } from '../../__tests__/support/mountEditor';

const mountOpenToggleWithCaretInBody = () => {
  const editor = mountEditor(<ToggleGutterPlugin />);
  updateEditor(editor, () => {
    $getRoot()
      .clear()
      .append($createToggleNode().append(paragraph('Head'), body('One')));
    const bodyBlock = $bodyOf($firstToggle()).getFirstChild();
    if (!$isElementNode(bodyBlock)) throw new Error('The body has no block');
    $selectTextOf(bodyBlock, 1);
  });
  return editor;
};

// Not user-event: its press puts the caret at the start of the header before the click lands, which a browser does not do on the gutter, so the caret would never be in the body when the plugin folds.
const clickGutter = async () => {
  fireEvent.click(screen.getByLabelText('Fold or unfold'));
  await act(() => Promise.resolve());
};

describe('ToggleGutterPlugin', () => {
  it('puts the caret at the end of the header when the toggle is folded with the caret in its body, so it never stays in the hidden body', async () => {
    const editor = mountOpenToggleWithCaretInBody();

    await clickGutter();

    expect(caretOf(editor)).toEqual({ block: 'Head', offset: 4 });
  });
});
