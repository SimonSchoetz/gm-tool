import { useSetting } from '@/data-access-layer';

export const useBorderEffectSetting = (
  key: 'borderGlow' | 'borderMotion',
): { isEnabled: boolean; toggle: () => void } => {
  const { value, update } = useSetting(key);
  const isEnabled = value?.enabled ?? true;

  const toggle = () => {
    update({ enabled: !isEnabled });
  };

  return { isEnabled, toggle };
};
