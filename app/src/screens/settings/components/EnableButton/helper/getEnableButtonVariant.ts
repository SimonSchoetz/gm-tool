import type { Button } from '@/components/Button/Button';

export const getEnableButtonVariant = (
  isEnabled: boolean,
): NonNullable<React.ComponentProps<typeof Button>['variant']> =>
  isEnabled ? 'toggle-on' : 'toggle-off';
