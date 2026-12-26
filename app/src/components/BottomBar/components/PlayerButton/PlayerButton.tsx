import { ClickableIcon } from '@/components/ClickableIcon/ClickableIcon';
import { cn } from '@/util/className';
import './PlayerButton.css';

type Props = Omit<
  React.ComponentProps<typeof ClickableIcon>,
  'type' | 'variant' | 'className'
> & {
  variant?: 'toggle' | 'mode';
};

export const PlayerButton = ({ variant, ...props }: Props) => (
  <ClickableIcon
    className={cn(
      'player-button',
      variant && `player-button--${variant}`,
      variant === 'mode' && props.isActive && 'player-button--on',
    )}
    type='button'
    {...props}
  />
);
