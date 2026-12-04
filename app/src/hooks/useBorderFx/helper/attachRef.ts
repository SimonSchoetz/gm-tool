import type { Ref } from 'react';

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
