import type { GlassPanel } from '../../../../GlassPanel/GlassPanel';

export const getNavButtonLook = (
  isDisabled: boolean,
  isAtTarget: boolean,
): NonNullable<React.ComponentProps<typeof GlassPanel>['buttonLook']> => {
  if (isDisabled) return 'disabled';
  return isAtTarget ? 'active' : 'idle';
};
