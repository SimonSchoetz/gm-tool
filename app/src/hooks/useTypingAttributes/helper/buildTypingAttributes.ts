type TypingAttributes = {
  autoCorrect?: 'off';
  spellCheck?: false;
  autoCapitalize?: 'off';
};

// A setting that is on adds no attribute, so the field keeps what it renders on its own.
export const buildTypingAttributes = (
  isAutocorrectEnabled: boolean,
  isAutoCapitalizationEnabled: boolean,
): TypingAttributes => ({
  // Spell checking goes off with autocorrect, since a host may stop autocorrect only for a field that is not spell checked.
  ...(!isAutocorrectEnabled && {
    autoCorrect: 'off' as const,
    spellCheck: false as const,
  }),
  ...(!isAutoCapitalizationEnabled && { autoCapitalize: 'off' as const }),
});
