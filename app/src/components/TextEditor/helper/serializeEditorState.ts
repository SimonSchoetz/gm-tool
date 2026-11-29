import type { EditorState } from 'lexical';

// The string a text field saves for the state: its JSON, or an empty string for an empty state.
export const serializeEditorState = (editorState: EditorState): string =>
  editorState.isEmpty() ? '' : JSON.stringify(editorState.toJSON());
