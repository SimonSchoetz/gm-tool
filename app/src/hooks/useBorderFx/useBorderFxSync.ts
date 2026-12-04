import { useEffect, useSyncExternalStore } from 'react';
import { useBorderEffectSetting } from '../useBorderEffectSetting';
import { configureBorderFx } from './helper/borderFxEngine';
import { prefersReducedMotion } from './helper/prefersReducedMotion';
import { subscribeToReducedMotion } from './helper/subscribeToReducedMotion';
import { writeBorderFxFlags } from './helper/writeBorderFxFlags';

export const useBorderFxSync = (): void => {
  const { isEnabled: glow } = useBorderEffectSetting('borderGlow');
  const { isEnabled: isMotionEnabled } = useBorderEffectSetting('borderMotion');
  const isMotionReduced = useSyncExternalStore(
    subscribeToReducedMotion,
    prefersReducedMotion,
  );
  const motion = isMotionEnabled && !isMotionReduced;

  useEffect(() => {
    writeBorderFxFlags(document.documentElement, { glow, motion });
    configureBorderFx({ glow, motion });
  }, [glow, motion]);
};
