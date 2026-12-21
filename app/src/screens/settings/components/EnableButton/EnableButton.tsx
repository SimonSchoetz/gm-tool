import { Button } from '@/components/Button/Button';
import { FCProps } from '@/types/fcProps.type';
import { cn } from '@/util/className';
import { getEnableButtonLabel } from './helper/getEnableButtonLabel';
import './EnableButton.css';

type Props = { settingName: string; isEnabled: boolean } & Omit<
  React.ComponentProps<typeof Button>,
  'label' | 'aria-label' | 'className' | 'buttonStyle' | 'glowColor'
>;

export const EnableButton: FCProps<Props> = ({
  settingName,
  isEnabled,
  ...rest
}) => {
  const label = getEnableButtonLabel(isEnabled);
  const accessibleName = `${settingName}: ${label}`;
  const glowColor = isEnabled ? 'success' : 'primary';

  return (
    <Button
      label={label}
      aria-label={accessibleName}
      className={cn('enable-button', isEnabled && 'enable-button-on')}
      glowColor={glowColor}
      {...rest}
    />
  );
};
