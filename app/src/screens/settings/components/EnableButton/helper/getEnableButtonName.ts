import { getEnableButtonLabel } from './getEnableButtonLabel';

export const getEnableButtonName = (
  settingName: string,
  isEnabled: boolean,
): string => `${settingName}: ${getEnableButtonLabel(isEnabled)}`;
