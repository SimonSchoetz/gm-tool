import { useSetting } from '@/data-access-layer';

export const useAnimationSetting = (): {
  storedValue: boolean | null;
  isEnabled: boolean;
  toggle: () => void;
} => {
  const { value, update } = useSetting('background');
  // Null until the setting is read; a consumer that must not act on the default before then reads this.
  const storedValue = value?.animation_enabled ?? null;
  const isEnabled = storedValue ?? true;

  const toggle = () => {
    update({ animation_enabled: !isEnabled });
  };

  return { storedValue, isEnabled, toggle };
};
