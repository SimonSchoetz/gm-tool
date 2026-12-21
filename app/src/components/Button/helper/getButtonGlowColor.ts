import type { GlowColor } from '@/hooks/useBorderFx';

export const getButtonGlowColor = (
  buttonStyle: Exclude<GlowColor, 'primary'> | undefined,
  variant: 'toggle-off' | 'toggle-on' | undefined,
): GlowColor => {
  if (buttonStyle) return buttonStyle;
  return variant === 'toggle-on' ? 'success' : 'primary';
};
