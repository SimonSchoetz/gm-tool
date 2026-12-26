// In the order the repeat button steps through them.
export const REPEAT_MODES = ['off', 'all', 'one'] as const;

export type RepeatMode = (typeof REPEAT_MODES)[number];
