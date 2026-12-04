import type { Ref } from 'react';

// Hands `node` to a caller's own ref and returns what undoes that; `null` without a ref.
export const attachRef = <T>(
  ref: Ref<T> | null,
  node: T,
): (() => void) | null => {
  if (typeof ref === 'function') {
    const cleanup = ref(node);
    return typeof cleanup === 'function'
      ? cleanup
      : () => {
          void ref(null);
        };
  }
  if (!ref) return null;
  ref.current = node;
  return () => {
    ref.current = null;
  };
};
