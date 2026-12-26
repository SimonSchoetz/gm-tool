import { GlassPanel } from '../GlassPanel/GlassPanel';
import type { FCProps } from '@/types/fcProps.type';
import { Link, useMatch } from '@tanstack/react-router';
import './ScreenNavBtn.css';
import type { RegisteredRouter } from '@tanstack/react-router';
import type { RouteToPath } from '@tanstack/router-core';
import { CSSProperties, ReactNode } from 'react';
import { getNavButtonLook } from './helper/getNavButtonLook';

type Props = {
  label: string;
  icon?: ReactNode;
  to: RouteToPath<RegisteredRouter>;
  isDisabled?: boolean;
  configColor?: string | null;
};

export const ScreenNavBtn: FCProps<Props> = ({
  label,
  icon,
  to,
  isDisabled = false,
  configColor,
}) => {
  // shouldThrow: false is required — omitting it causes a runtime error when the route is not active
  const isAtTarget = !!useMatch({ from: to, shouldThrow: false });
  const buttonLook = getNavButtonLook(isDisabled, isAtTarget);

  return (
    <GlassPanel
      reflectsLight={!isDisabled}
      intensity='bright'
      buttonLook={buttonLook}
      className='nav-button'
      style={
        {
          '--rt-screen-nav-btn-color': configColor ?? 'var(--color-fg)',
        } as CSSProperties
      }
    >
      <Link
        to={to}
        disabled={isDisabled}
        aria-disabled={isDisabled || isAtTarget}
        aria-label={`Navigate to ${label}`}
        className='screen-nav-btn-content content-center'
      >
        {icon}
        <span>{label}</span>
      </Link>
    </GlassPanel>
  );
};
