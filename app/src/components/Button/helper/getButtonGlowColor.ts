import type { GlowColor } from '@/hooks/useBorderFx';
import type { Button } from '../Button';

type ButtonProps = React.ComponentProps<typeof Button>;

export const getButtonGlowColor = (
  buttonStyle: ButtonProps['buttonStyle'],
  variant: ButtonProps['variant'],
): GlowColor => {
  if (buttonStyle) return buttonStyle;
  return variant === 'toggle-on' ? 'success' : 'primary';
};
