import type { SettingsKey } from '@db/_settings';

export const settingsKeys = {
  setting: (key: SettingsKey) => ['settings', key] as const,
  writeSetting: (key: SettingsKey) => ['write-setting', key] as const,
};
