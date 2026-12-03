import { getEnableButtonLabel } from './getEnableButtonLabel';

// The accessible name holds the setting's name: every toggle shows only its state, which alone would name them all alike.
export const getEnableButtonName = (
  settingName: string,
  isEnabled: boolean,
): string => `${settingName}: ${getEnableButtonLabel(isEnabled)}`;
