import { describe, expect, it } from 'vitest';
import { $createToggleNode } from '../ToggleNode';
import {
  $firstToggle,
  body,
  makeEditor,
  paragraph,
  setRootChildren,
} from '../../plugins/__tests__/support/editorBlockFixtures';

const makeToggleEditor = () => {
  const editor = makeEditor();
  setRootChildren(editor, () => [
    $createToggleNode().append(paragraph('Header'), body('Body')),
  ]);
  return editor;
};

describe('ToggleNode', () => {
  it('reads the fold state set earlier in the same update through a reference held from before', () => {
    const editor = makeToggleEditor();
    let collapsed: boolean | null = null;

    editor.update(
      () => {
        const toggle = $firstToggle();
        toggle.setCollapsed(true);
        collapsed = toggle.isCollapsed();
      },
      { discrete: true },
    );

    expect(collapsed).toBe(true);
  });

  it('unfolds again when one held reference is toggled twice in the same update', () => {
    const editor = makeToggleEditor();

    editor.update(
      () => {
        const toggle = $firstToggle();
        toggle.toggleCollapsed();
        toggle.toggleCollapsed();
      },
      { discrete: true },
    );

    expect(editor.read(() => $firstToggle().isCollapsed())).toBe(false);
  });
});
