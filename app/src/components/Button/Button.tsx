import { FCProps } from '@/types/fcProps.type';

import './Button.css';
import { ActionContainer } from '../ActionContainer/ActionContainer';
import { GlassPanel } from '../GlassPanel/GlassPanel';
import { cn } from '@/util/className';
import type { GlowColor } from '@/hooks/useBorderFx';
import { getButtonGlowColor } from './helper/getButtonGlowColor';

type Props = {
  buttonStyle?: Exclude<GlowColor, 'primary'>;
  variant?: 'toggle-off' | 'toggle-on';
} & React.ComponentProps<typeof ActionContainer>;

export const Button: FCProps<Props> = ({
  onClick,
  label,
  buttonStyle,
  variant,
  className,
  ...props
}) => {
  const glowColor = getButtonGlowColor(buttonStyle, variant);

  return (
    <GlassPanel
      buttonLook='idle'
      className={cn('button', variant && `button--${variant}`, className)}
      reflectsLight={!props.disabled}
      glowColor={glowColor}
    >
      <ActionContainer
        className={cn(
          'button-label',
          buttonStyle && `button-label--${buttonStyle}`,
        )}
        label={label}
        onClick={onClick}
        {...props}
      >
        {label}
      </ActionContainer>
    </GlassPanel>
  );
};
