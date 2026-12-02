import { useState, useLayoutEffect } from 'react';
import type { RefObject } from 'react';
import type { PopupPlacement, PopupPosition } from '../types/popup.type';

export const useClampedPosition = (
  popupRef: RefObject<HTMLElement | null>,
  position: PopupPosition,
  placement: PopupPlacement,
): PopupPosition => {
  const [x, setX] = useState(position.x);
  const [y, setY] = useState(position.y);

  useLayoutEffect(() => {
    const popup = popupRef.current;
    if (!popup) return;

    const clamp = () => {
      const { width, height } = popup.getBoundingClientRect();
      setX(Math.max(0, Math.min(position.x, window.innerWidth - width)));
      setY(
        placement === 'below'
          ? Math.max(0, Math.min(position.y, window.innerHeight - height))
          : Math.max(height, Math.min(position.y, window.innerHeight)),
      );
    };
    // The first clamp runs synchronously in this layout effect, so a popup spawned near a window edge is never painted off-screen.
    clamp();

    // Content that loads after the popup opens makes it larger.
    const observer = new ResizeObserver(clamp);
    observer.observe(popup);
    return () => {
      observer.disconnect();
    };
  }, [popupRef, position.x, position.y, placement]);

  return { x, y };
};
