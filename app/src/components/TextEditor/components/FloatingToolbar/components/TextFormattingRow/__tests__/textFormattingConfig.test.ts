import { describe, expect, it } from 'vitest';
import { textEditorTheme } from '../../../../../textEditorTheme';
import { headingBtns, textFormatBtns } from '../textFormattingConfig';

describe('textFormattingConfig', () => {
  it('offers no text format the editor theme gives no class', () => {
    const unstyled = textFormatBtns.filter(
      ({ formatType }) => (textEditorTheme.text?.[formatType] ?? null) === null,
    );

    expect(unstyled).toEqual([]);
  });

  it('offers no heading level the editor theme gives no class', () => {
    const unstyled = headingBtns.filter(
      ({ headingType }) =>
        headingType !== 'paragraph' &&
        (textEditorTheme.heading?.[headingType] ?? null) === null,
    );

    expect(unstyled).toEqual([]);
  });
});
