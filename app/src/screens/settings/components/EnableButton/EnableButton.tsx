import { Button } from '@/components/Button/Button';
import { FCProps } from '@/types/fcProps.type';
import { cn } from '@/util/className';
import { getEnableButtonLabel } from './helper/getEnableButtonLabel';
import { getEnableButtonName } from './helper/getEnableButtonName';
import './EnableButton.css';

type Props = { settingName: string; isEnabled: boolean } & Omit<
  React.ComponentProps<typeof Button>,
  'label' | 'aria-label'
>;

export const EnableButton: FCProps<Props> = ({
  settingName,
  isEnabled,
  ...rest
}) => {
  const label = getEnableButtonLabel(isEnabled);
  const accessibleName = getEnableButtonName(settingName, isEnabled);

  return (
    <Button
      label={label}
      aria-label={accessibleName}
      className={cn('enable-button', isEnabled && 'enable-button-on')}
      {...rest}
    />
  );
};
