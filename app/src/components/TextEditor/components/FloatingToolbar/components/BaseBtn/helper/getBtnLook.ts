import type { GlassPanel } from '../../../../../../GlassPanel/GlassPanel';

export const getBtnLook = (
  isActive: boolean,
): NonNullable<React.ComponentProps<typeof GlassPanel>['buttonLook']> =>
  isActive ? 'active' : 'idle';
