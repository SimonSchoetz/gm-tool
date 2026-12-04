import { useSetting } from '@/data-access-layer';

export const useBorderEffectSetting = (
  key: 'borderGlow' | 'borderMotion',
): { isEnabled: boolean; toggle: () => void } => {
  const { value, update } = useSetting(key);
  // Unset reads as on, as in `useTypingSetting`.
  const isEnabled = value?.enabled ?? true;

  const toggle = () => {
    update({ enabled: !isEnabled });
  };

  return { isEnabled, toggle };
};
