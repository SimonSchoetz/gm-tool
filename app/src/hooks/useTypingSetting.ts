import { useSetting } from '@/data-access-layer';

export const useTypingSetting = (
  key: 'autocorrect' | 'autoCapitalization',
): { isEnabled: boolean; toggle: () => void } => {
  const { value, update } = useSetting(key);
  // A device that never set the key has no row, which reads as on.
  const isEnabled = value?.enabled ?? true;

  const toggle = () => {
    update({ enabled: !isEnabled });
  };

  return { isEnabled, toggle };
};
