import { GlassPanel } from '../GlassPanel/GlassPanel';
import type { FCProps } from '@/types/fcProps.type';
import { Link, useMatch } from '@tanstack/react-router';
import './ScreenNavBtn.css';
import type { RegisteredRouter } from '@tanstack/react-router';
import type { RouteToPath } from '@tanstack/router-core';
import { CSSProperties, ReactNode } from 'react';
import { cn } from '@/util/className';
import { getNavButtonLook } from './helper/getNavButtonLook';

type Props = {
  label: string;
  icon?: ReactNode;
  to: RouteToPath<RegisteredRouter>;
  isDisabled?: boolean;
  configColor?: string | null;
  // `icon` shows no label: the label names the button and is its tooltip.
  variant?: 'icon';
};

export const ScreenNavBtn: FCProps<Props> = ({
  label,
  icon,
  to,
  isDisabled = false,
  configColor,
  variant,
}) => {
  // shouldThrow: false is required — omitting it causes a runtime error when the route is not active
  const isAtTarget = !!useMatch({ from: to, shouldThrow: false });
  const buttonLook = getNavButtonLook(isDisabled, isAtTarget);
  const shownLabel = variant === 'icon' ? null : <span>{label}</span>;

  return (
    <GlassPanel
      reflectsLight={!isDisabled}
      intensity='bright'
      buttonLook={buttonLook}
      className={cn('nav-button', variant && `nav-button--${variant}`)}
      // On the root: the active link takes no pointer events, so a tooltip on it would never show.
      {...(variant === 'icon' && { title: label })}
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
        {shownLabel}
      </Link>
    </GlassPanel>
  );
};
