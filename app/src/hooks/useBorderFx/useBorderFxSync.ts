import { useEffect } from 'react';
import { useBorderEffectSetting } from '../useBorderEffectSetting';
import { usePrefersReducedMotion } from '../usePrefersReducedMotion';
import { configureBorderFx } from './helper/borderFxEngine';
import { writeBorderFxFlags } from './helper/writeBorderFxFlags';

export const useBorderFxSync = (): void => {
  const { isEnabled: glow } = useBorderEffectSetting('borderGlow');
  const { isEnabled: isMotionEnabled } = useBorderEffectSetting('borderMotion');
  const isMotionReduced = usePrefersReducedMotion();
  const motion = isMotionEnabled && !isMotionReduced;

  useEffect(() => {
    writeBorderFxFlags(document.documentElement, { glow, motion });
    configureBorderFx({ glow, motion });
  }, [glow, motion]);
};
