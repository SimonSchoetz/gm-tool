import { ClickableIcon } from '@/components/ClickableIcon/ClickableIcon';
import { cn } from '@/util/className';
import './PlayerButton.css';

type Props = Omit<React.ComponentProps<typeof ClickableIcon>, 'type'>;

export const PlayerButton = ({ className, ...props }: Props) => (
  <ClickableIcon
    className={cn('player-button', className)}
    type='button'
    {...props}
  />
);
