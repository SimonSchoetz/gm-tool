import { FCProps } from '@/types/fcProps.type';

import './Button.css';
import { ActionContainer } from '../ActionContainer/ActionContainer';
import { GlassPanel } from '../GlassPanel/GlassPanel';
import { cn } from '@/util/className';

type Props = { buttonStyle?: 'danger' | 'success' } & React.ComponentProps<
  typeof ActionContainer
>;

export const Button: FCProps<Props> = ({
  onClick,
  label,
  buttonStyle,
  className,
  ...props
}) => {
  return (
    <GlassPanel
      className={cn(
        'global-btn-styles',
        'button',
        buttonStyle && `border-fx--${buttonStyle}`,
        className,
      )}
      reflectsLight={!props.disabled}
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
