import { Button } from '@/components/Button/Button';
import { FCProps } from '@/types/fcProps.type';
import { getEnableButtonLabel } from './helper/getEnableButtonLabel';

type Props = { settingName: string; isEnabled: boolean } & Omit<
  React.ComponentProps<typeof Button>,
  'label' | 'aria-label' | 'className' | 'buttonStyle' | 'variant'
>;

export const EnableButton: FCProps<Props> = ({
  settingName,
  isEnabled,
  ...rest
}) => {
  const label = getEnableButtonLabel(isEnabled);
  const accessibleName = `${settingName}: ${label}`;
  const variant = isEnabled ? 'toggle-on' : 'toggle-off';

  return (
    <Button
      label={label}
      aria-label={accessibleName}
      variant={variant}
      {...rest}
    />
  );
};
