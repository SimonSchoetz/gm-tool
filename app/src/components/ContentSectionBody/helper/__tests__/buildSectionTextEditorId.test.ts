import { describe, expect, it } from 'vitest';
import { buildSectionTextEditorId } from '../buildSectionTextEditorId';

describe('buildSectionTextEditorId', () => {
  it('differs between sections and between modes, so switching either never keeps the previous content in the editor', () => {
    const ids = [
      buildSectionTextEditorId('content-section', 's1', false),
      buildSectionTextEditorId('content-section', 's2', false),
      buildSectionTextEditorId('content-section', 's1', true),
    ];

    expect(new Set(ids).size).toBe(ids.length);
  });
});
