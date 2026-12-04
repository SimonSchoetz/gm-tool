import { ReactNode } from 'react';
import { FCProps } from '@/types/fcProps.type';
import { cn } from '@/util/className';
import { useBorderFx } from '@/hooks/useBorderFx';
import { ActionContainer } from '../ActionContainer/ActionContainer';
import './ClickableIcon.css';

type Props = {
  icon: ReactNode;
  isActive?: boolean;
  variant?: 'danger';
} & React.ComponentProps<typeof ActionContainer>;

export const ClickableIcon: FCProps<Props> = ({
  icon,
  isActive,
  variant,
  className,
  ref,
  ...rest
}) => {
  const iconRef = useBorderFx<HTMLButtonElement>(
    rest.disabled ? null : 'icon',
    ref ?? null,
    '--clickable-icon-level',
  );

  return (
    <ActionContainer
      ref={iconRef}
      className={cn(
        'clickable-icon',
        isActive && 'clickable-icon--active',
        variant === 'danger' && 'clickable-icon--danger',
        rest.disabled && 'clickable-icon--disabled',
        className,
      )}
      {...rest}
    >
      {icon}
    </ActionContainer>
  );
};
