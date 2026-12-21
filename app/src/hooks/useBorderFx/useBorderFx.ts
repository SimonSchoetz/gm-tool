import { useCallback, type Ref, type RefCallback } from 'react';
import { attachRef } from './helper/attachRef';
import { registerBorderFx } from './helper/borderFxEngine';

export const useBorderFx = <T extends HTMLElement>(
  isEnabled: boolean,
  outerRef: Ref<T> | null,
  isBottomOnlyUntilHover = false,
): RefCallback<T> =>
  // Stable for the element's `ref`: a new identity would register the element anew.
  useCallback(
    (node: T | null) => {
      if (!node) return;
      const detach = attachRef(outerRef, node);
      const unregister = isEnabled
        ? registerBorderFx(node, isBottomOnlyUntilHover)
        : null;
      return () => {
        unregister?.();
        detach?.();
      };
    },
    [isEnabled, outerRef, isBottomOnlyUntilHover],
  );
