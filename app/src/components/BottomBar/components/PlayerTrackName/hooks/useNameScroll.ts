import { useCallback, useEffect, useRef, useState } from 'react';
import { usePrefersReducedMotion } from '@/hooks/usePrefersReducedMotion';
import { writeNameScrollFrame } from '../helper/writeNameScrollFrame';

// `nameKey` differs for another track or another text, which starts the scroll over.
export const useNameScroll = (nameKey: string) => {
  const boxRef = useRef<HTMLDivElement | null>(null);
  const textRef = useRef<HTMLSpanElement | null>(null);
  const elapsedRef = useRef(0);
  const [overflow, setOverflow] = useState(0);
  const [isHovered, setIsHovered] = useState(false);
  const [isFocused, setIsFocused] = useState(false);
  const [heldKey, setHeldKey] = useState<string | null>(null);
  const isReducedMotion = usePrefersReducedMotion();
  if (heldKey !== null && heldKey !== nameKey) setHeldKey(null);
  const isHeld = heldKey === nameKey;
  const isCutOff = overflow > 0;
  const isRunning =
    !isReducedMotion && isCutOff && !isHeld && (isHovered || isFocused);

  useEffect(() => {
    const box = boxRef.current;
    const text = textRef.current;
    if (box === null || text === null) return;
    const observer = new ResizeObserver(() => {
      setOverflow(Math.max(0, text.offsetWidth - box.clientWidth));
    });
    observer.observe(box);
    observer.observe(text);
    return () => {
      observer.disconnect();
    };
  }, []);

  // Declared before the loop, so a new name is at its start before the next frame.
  useEffect(() => {
    elapsedRef.current = 0;
    writeNameScrollFrame(boxRef.current, textRef.current, 0, overflow);
  }, [nameKey, overflow, isReducedMotion]);

  useEffect(() => {
    if (!isRunning) return;
    let previous: number | null = null;
    const tick = (now: number) => {
      elapsedRef.current += now - (previous ?? now);
      previous = now;
      writeNameScrollFrame(
        boxRef.current,
        textRef.current,
        elapsedRef.current,
        overflow,
      );
      frame = requestAnimationFrame(tick);
    };
    let frame = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(frame);
    };
  }, [isRunning, overflow]);

  const rewind = () => {
    elapsedRef.current = 0;
    writeNameScrollFrame(boxRef.current, textRef.current, 0, overflow);
    setHeldKey(null);
  };

  // `useCallback`: the consumer is the button's `ref`, whose cleanup must run only when the button goes. A button removed while focused fires no blur.
  const buttonRef = useCallback(
    () => () => {
      setIsFocused(false);
    },
    [],
  );

  return {
    boxRef,
    textRef,
    buttonRef,
    isCutOff,
    isReducedMotion,
    onPointerEnter: () => {
      setIsHovered(true);
    },
    onPointerLeave: () => {
      setIsHovered(false);
      rewind();
    },
    onFocus: () => {
      setIsFocused(true);
    },
    onBlur: () => {
      setIsFocused(false);
      rewind();
    },
    toggleHold: () => {
      setHeldKey(isHeld ? null : nameKey);
    },
  };
};
