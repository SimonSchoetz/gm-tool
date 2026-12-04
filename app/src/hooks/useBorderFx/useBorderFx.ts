import { useCallback, type Ref, type RefCallback } from 'react';
import { attachRef } from './helper/attachRef';
import { registerBorderFx } from './helper/borderFxEngine';

type UseBorderFx = {
  <T extends HTMLElement>(
    kind: 'box' | null,
    outerRef: Ref<T> | null,
  ): RefCallback<T>;
  // `levelProperty` is the custom property the icon's own stylesheet reads its level from.
  <T extends HTMLElement>(
    kind: 'icon' | null,
    outerRef: Ref<T> | null,
    levelProperty: string,
  ): RefCallback<T>;
};

// The `ref` for an element that reacts to the cursor, a `box` with its border and an `icon` with its colour and a wobble, forwarding the node to the caller's own `outerRef`; `kind: null` only forwards.
export const useBorderFx: UseBorderFx = <T extends HTMLElement>(
  kind: 'box' | 'icon' | null,
  outerRef: Ref<T> | null,
  levelProperty?: string,
): RefCallback<T> =>
  // Stable because it is the consumer element's `ref`: a new identity on every render would register the element anew and drop what is drawn on it.
  useCallback(
    (node: T | null) => {
      if (!node) return;
      const detach = attachRef(outerRef, node);
      const unregister =
        kind === null
          ? null
          : registerBorderFx(
              node,
              kind === 'icon' ? (levelProperty ?? null) : null,
            );
      return () => {
        unregister?.();
        detach?.();
      };
    },
    [kind, outerRef, levelProperty],
  );
