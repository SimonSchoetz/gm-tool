import { useCallback, type Ref, type RefCallback } from 'react';
import { attachRef } from './helper/attachRef';
import { registerBorderFx } from './helper/borderFxEngine';

// The `ref` for an element whose border reflects the cursor, forwarding the node to the caller's own `outerRef`; `kind: null` only forwards.
export const useBorderFx = <T extends HTMLElement>(
  kind: 'box' | null,
  outerRef: Ref<T> | null,
): RefCallback<T> =>
  // Stable because it is the consumer element's `ref`: a new identity on every render would register the element anew and drop what is drawn on it.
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
