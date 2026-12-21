export type GlowColor = 'primary' | 'danger' | 'success';

export const getGlowColorClass = (glowColor: GlowColor): string | null =>
  glowColor === 'primary' ? null : `border-fx--${glowColor}`;
