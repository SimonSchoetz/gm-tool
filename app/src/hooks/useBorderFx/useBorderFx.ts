import { useCallback, type Ref, type RefCallback } from 'react';
import { attachRef } from './helper/attachRef';
import { registerBorderFx, type BorderFxLook } from './helper/borderFxEngine';

export const useBorderFx = <T extends HTMLElement>(
  look: BorderFxLook | null,
  outerRef: Ref<T> | null,
): RefCallback<T> =>
  // Stable for the element's `ref`: a new identity would register the element anew.
  useCallback(
    (node: T | null) => {
      if (!node) return;
      const detach = attachRef(outerRef, node);
      const unregister = look ? registerBorderFx(node, look) : null;
      return () => {
        unregister?.();
        detach?.();
      };
    },
    [look, outerRef],
  );
