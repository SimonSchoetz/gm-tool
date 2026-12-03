// @vitest-environment node
import { describe, expect, it } from 'vitest';
import { buildNestedBlocksState } from '../nestedBlocksState';

type SavedNode = {
  type: string;
  children?: SavedNode[];
  listType?: string;
};

const rootChildren = (): SavedNode[] => {
  const state = JSON.parse(buildNestedBlocksState()) as {
    root: SavedNode;
  };
  return state.root.children ?? [];
};

describe('buildNestedBlocksState', () => {
  it('holds a bullet list, a numbered list, a check list, an open toggle, a collapsed toggle, a heading, two paragraphs and three more toggles, in that order', () => {
    expect(rootChildren().map((block) => block.type)).toEqual([
      'list',
      'list',
      'list',
      'toggle',
      'toggle',
      'heading',
      'paragraph',
      'paragraph',
      'toggle',
      'toggle',
      'toggle',
    ]);
    expect(
      rootChildren()
        .slice(0, 3)
        .map((list) => list.listType),
    ).toEqual(['bullet', 'number', 'check']);
  });
});
