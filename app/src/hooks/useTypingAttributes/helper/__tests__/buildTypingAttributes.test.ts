import { describe, expect, it } from 'vitest';
import { buildTypingAttributes } from '../buildTypingAttributes';

describe('buildTypingAttributes', () => {
  it('adds no attribute while both settings are on', () => {
    expect(buildTypingAttributes(true, true)).toStrictEqual({});
  });

  it('stops autocorrect and spell checking alone when autocorrect is off', () => {
    expect(buildTypingAttributes(false, true)).toStrictEqual({
      autoCorrect: 'off',
      spellCheck: false,
    });
  });

  it('stops auto-capitalization alone when auto-capitalization is off', () => {
    expect(buildTypingAttributes(true, false)).toStrictEqual({
      autoCapitalize: 'off',
    });
  });

  it('stops all of them when both settings are off', () => {
    expect(buildTypingAttributes(false, false)).toStrictEqual({
      autoCorrect: 'off',
      spellCheck: false,
      autoCapitalize: 'off',
    });
  });
});
