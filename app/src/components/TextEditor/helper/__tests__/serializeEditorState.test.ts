import { describe, expect, it, vi } from 'vitest';
import type { EditorState } from 'lexical';
import { serializeEditorState } from '../serializeEditorState';

const stateStub = (isEmpty: boolean, json: object) => {
  const toJSON = vi.fn(() => json);
  const state = {
    isEmpty: vi.fn(() => isEmpty),
    toJSON,
  } as unknown as EditorState;
  return { state, toJSON };
};

describe('serializeEditorState', () => {
  it('saves an empty state as an empty string, without serializing it', () => {
    const { state, toJSON } = stateStub(true, { root: {} });

    expect(serializeEditorState(state)).toBe('');
    expect(toJSON).not.toHaveBeenCalled();
  });

  it("saves a state with content as the JSON of the state's serialized form, not of the state itself", () => {
    const json = { root: { children: [{ type: 'paragraph' }] } };
    const { state } = stateStub(false, json);

    const saved = serializeEditorState(state);

    expect(saved).toBe(JSON.stringify(json));
    expect(JSON.parse(saved)).toEqual(json);
  });
});
