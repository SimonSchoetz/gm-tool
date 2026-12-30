import { GlassPanel } from '../GlassPanel/GlassPanel';
import type { FCProps } from '@/types/fcProps.type';
import { Link, useMatch } from '@tanstack/react-router';
import './ScreenNavBtn.css';
import type { RegisteredRouter } from '@tanstack/react-router';
import type { RouteToPath } from '@tanstack/router-core';
import { CSSProperties, ReactNode } from 'react';
import { cn } from '@/util/className';
import { getNavButtonLook } from './helper/getNavButtonLook';
import { getNavButtonTint } from './helper/getNavButtonTint';

type Props = {
  label: string;
  to: RouteToPath<RegisteredRouter>;
  isDisabled?: boolean;
} & (
  | { variant: 'icon'; icon: ReactNode; configColor?: never }
  | { variant?: never; icon?: never; configColor: string | null }
);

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
  const textColor = configColor ?? 'var(--color-fg)';
  const engagedTint = getNavButtonTint(variant ?? null, textColor);

  return (
    <GlassPanel
      reflectsLight={!isDisabled}
      intensity='bright'
      buttonLook={buttonLook}
      engagedTint={engagedTint}
      className={cn('nav-button', variant && `nav-button--${variant}`)}
      // On the root: the active link takes no pointer events, so a tooltip on it would never show.
      {...(variant === 'icon' && { title: label })}
      style={
        {
          '--rt-screen-nav-btn-color': textColor,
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
