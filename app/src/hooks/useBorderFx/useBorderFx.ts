import { useCallback, type Ref, type RefCallback } from 'react';
import { attachRef } from './helper/attachRef';
import { registerBorderFx } from './helper/borderFxEngine';

type UseBorderFx = {
  <T extends HTMLElement>(
    kind: 'box' | null,
    outerRef: Ref<T> | null,
  ): RefCallback<T>;
  <T extends HTMLElement>(
    kind: 'icon' | null,
    outerRef: Ref<T> | null,
    levelProperty: string,
  ): RefCallback<T>;
};

export const useBorderFx: UseBorderFx = <T extends HTMLElement>(
  kind: 'box' | 'icon' | null,
  outerRef: Ref<T> | null,
  levelProperty?: string,
): RefCallback<T> =>
  // Stable for the element's `ref`: a new identity would register the element anew.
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
