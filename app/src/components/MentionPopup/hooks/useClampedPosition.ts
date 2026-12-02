import { useState, useLayoutEffect } from 'react';
import type { RefObject } from 'react';
import type { PopupPlacement, PopupPosition } from '../MentionPopup';

export const useClampedPosition = (
  popupRef: RefObject<HTMLElement | null>,
  position: PopupPosition,
  placement: PopupPlacement,
): PopupPosition => {
  const [clamped, setClamped] = useState(position);

  useLayoutEffect(() => {
    // Reads the popup's dimensions to clamp its position within the window, the first time before paint, so a popup spawned near a window edge never appears off-screen.
    const popup = popupRef.current;
    if (!popup) return;

    const clamp = () => {
      const { width, height } = popup.getBoundingClientRect();
      const x = Math.max(0, Math.min(position.x, window.innerWidth - width));
      const y =
        placement === 'below'
          ? Math.max(0, Math.min(position.y, window.innerHeight - height))
          : Math.max(height, Math.min(position.y, window.innerHeight));
      setClamped((prev) => (prev.x === x && prev.y === y ? prev : { x, y }));
    };
    clamp();

    // Content that loads after the popup opens makes it larger.
    const observer = new ResizeObserver(clamp);
    observer.observe(popup);
    return () => {
      observer.disconnect();
    };
  }, [popupRef, position.x, position.y, placement]);

  return clamped;
};
