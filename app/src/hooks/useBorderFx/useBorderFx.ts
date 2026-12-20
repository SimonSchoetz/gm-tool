import { useCallback, type Ref, type RefCallback } from 'react';
import { attachRef } from './helper/attachRef';
import { registerBorderFx } from './helper/borderFxEngine';

export const useBorderFx = <T extends HTMLElement>(
  kind: 'box' | null,
  outerRef: Ref<T> | null,
): RefCallback<T> =>
  // Stable for the element's `ref`: a new identity would register the element anew.
  useCallback(
    (node: T | null) => {
      if (!node) return;
      const detach = attachRef(outerRef, node);
      const unregister = kind === null ? null : registerBorderFx(node);
      return () => {
        unregister?.();
        detach?.();
      };
    },
    [kind, outerRef],
  );
