export type GlowColor = 'primary' | 'danger' | 'success';

/** The modifier class of `styles/border-fx.css`. */
export const getGlowColorClass = (glowColor: GlowColor): string | null =>
  glowColor === 'primary' ? null : `border-fx--${glowColor}`;
