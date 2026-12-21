import { FCProps } from '@/types/fcProps.type';

import './Button.css';
import { ActionContainer } from '../ActionContainer/ActionContainer';
import { GlassPanel } from '../GlassPanel/GlassPanel';
import { cn } from '@/util/className';

type GlowColor = NonNullable<
  React.ComponentProps<typeof GlassPanel>['glowColor']
>;

type Props = {
  buttonStyle?: Exclude<GlowColor, 'primary'>;
  glowColor?: GlowColor;
} & React.ComponentProps<typeof ActionContainer>;

export const Button: FCProps<Props> = ({
  onClick,
  label,
  buttonStyle,
  glowColor = 'primary',
  className,
  ...props
}) => {
  const panelGlowColor = buttonStyle ?? glowColor;

  return (
    <GlassPanel
      className={cn('global-btn-styles', 'button', className)}
      reflectsLight={!props.disabled}
      glowColor={panelGlowColor}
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
