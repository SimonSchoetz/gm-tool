import { useState } from 'react';
import { describe, expect, it } from 'vitest';
import { act } from '@testing-library/react';
import { $getRoot, type LexicalEditor } from 'lexical';
import { mountEditor, updateEditor } from '../../__tests__/support/mountEditor';
import {
  makeEditor,
  paragraph,
  setRootChildren,
} from '../../__tests__/support/editorBlockFixtures';
import { EXTERNAL_SYNC_TAG } from '../../../TextEditor.constants';
import { ExternalValueSyncPlugin } from '../ExternalValueSyncPlugin';

// The string a text field saves for a document of one paragraph holding the text.
const savedValueOf = (text: string): string => {
  const source = makeEditor();
  setRootChildren(source, () => [paragraph(text)]);
  return JSON.stringify(source.getEditorState().toJSON());
};

// Mounts the plugin on an editor that already holds the text, and returns the editor with a way to hand the plugin a later value.
const mountSynced = (text: string) => {
  const initial = savedValueOf(text);
  let setValue: ((value: string) => void) | null = null;
  const Host = () => {
    const [value, set] = useState(initial);
    setValue = set;
    return <ExternalValueSyncPlugin value={value} />;
  };
  const editor = mountEditor(<Host />, initial);
  const receive = async (value: string) => {
    await act(async () => {
      setValue?.(value);
      await Promise.resolve();
    });
  };
  return { editor, receive };
};

const blocksOf = (editor: LexicalEditor): [string, string][] =>
  editor.read('latest', () =>
    $getRoot()
      .getChildren()
      .map((block) => [block.getType(), block.getTextContent()]),
  );

// Whether each update committed from now on carries the tag that keeps it from being saved back.
const watchUpdates = (editor: LexicalEditor): boolean[] => {
  const tagged: boolean[] = [];
  editor.registerUpdateListener(({ tags }) => {
    tagged.push(tags.has(EXTERNAL_SYNC_TAG));
  });
  return tagged;
};

describe('ExternalValueSyncPlugin', () => {
  it('shows a value that arrives while the editor is not focused, tagged so it is not saved back', async () => {
    const { editor, receive } = mountSynced('Local');
    const tagged = watchUpdates(editor);

    await receive(savedValueOf('Incoming'));

    expect(blocksOf(editor)).toEqual([['paragraph', 'Incoming']]);
    expect(tagged).toEqual([true]);
  });

  it('takes a value that arrives while the editor has no element on the page, which cannot hold the focus', async () => {
    const { editor, receive } = mountSynced('Local');
    act(() => {
      editor.setRootElement(null);
    });

    await receive(savedValueOf('Incoming'));

    expect(blocksOf(editor)).toEqual([['paragraph', 'Incoming']]);
  });

  it('keeps what a focused editor holds when a value arrives, so typing is not overwritten', async () => {
    const { editor, receive } = mountSynced('Local');
    const root = editor.getRootElement();
    act(() => {
      root?.focus();
    });
    expect(document.activeElement).toBe(root);

    await receive(savedValueOf('Incoming'));

    expect(blocksOf(editor)).toEqual([['paragraph', 'Local']]);
  });

  it('writes nothing when the value that arrives is what the editor already holds, as the echo of a local save is', async () => {
    const { editor, receive } = mountSynced('Local');
    updateEditor(editor, () => {
      $getRoot().clear().append(paragraph('Typed'));
    });
    const held = editor.getEditorState();
    const tagged = watchUpdates(editor);

    await receive(JSON.stringify(held.toJSON()));

    expect(editor.getEditorState()).toBe(held);
    expect(tagged).toEqual([]);
  });

  it('leaves one empty paragraph, tagged, when the value that arrives holds no document', async () => {
    const { editor, receive } = mountSynced('Local');
    const tagged = watchUpdates(editor);

    await receive('');

    expect(blocksOf(editor)).toEqual([['paragraph', '']]);
    expect(tagged).toEqual([true]);
  });
});
