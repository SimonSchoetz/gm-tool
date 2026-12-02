import { describe, expect, it } from 'vitest';
import { paragraph } from '../../../../../__tests__/support/editorBlockFixtures';
import { removeRenderedEditors, renderedEditor } from '../renderedEditor';

describe('renderedEditor', () => {
  it('renders the blocks into the document until the rendered editors are removed', () => {
    const editor = renderedEditor(() => [paragraph('rendered')]);
    expect(editor.getRootElement()?.isConnected).toBe(true);
    expect(document.body.textContent).toContain('rendered');

    removeRenderedEditors();

    expect(document.body.textContent).not.toContain('rendered');
  });
});
