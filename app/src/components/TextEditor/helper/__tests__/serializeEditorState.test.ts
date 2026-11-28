import { describe, expect, it } from 'vitest';
import {
  $createParagraphNode,
  $createTextNode,
  $getRoot,
  createEditor,
} from 'lexical';
import { serializeEditorState } from '../serializeEditorState';

describe('serializeEditorState', () => {
  it('saves an empty state as an empty string, not as an empty document', () => {
    expect(serializeEditorState(createEditor().getEditorState())).toBe('');
  });

  it('saves a state with content as JSON an editor reads back with that content', () => {
    const editor = createEditor();
    editor.update(
      () => {
        $getRoot().append(
          $createParagraphNode().append($createTextNode('Saved text')),
        );
      },
      { discrete: true },
    );

    const saved = serializeEditorState(editor.getEditorState());

    const readBack = createEditor()
      .parseEditorState(saved)
      .read(() => $getRoot().getTextContent());
    expect(readBack).toBe('Saved text');
  });
});
