import { useState, useRef } from 'react';
import React from 'react';

type Position = { x: number; y: number };

type DragOrigin = {
  startX: number;
  startY: number;
  originX: number;
  originY: number;
};

export const useDraggable = (
  initialPosition: Position,
  readOrigin?: () => Position,
): {
  position: Position;
  draggableProps: {
    onPointerDown: (e: React.PointerEvent) => void;
    onPointerMove: (e: React.PointerEvent) => void;
    onPointerUp: (e: React.PointerEvent) => void;
  };
} => {
  const [position, setPosition] = useState(initialPosition);
  const dragRef = useRef<DragOrigin | null>(null);

  const onPointerDown = (e: React.PointerEvent) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    // A caller may draw the element elsewhere than the position held here; the drag starts from where it is drawn.
    const origin = readOrigin?.() ?? position;
    dragRef.current = {
      startX: e.clientX,
      startY: e.clientY,
      originX: origin.x,
      originY: origin.y,
    };
  };

  const onPointerMove = (e: React.PointerEvent) => {
    if (dragRef.current === null) return;
    const dx = e.clientX - dragRef.current.startX;
    const dy = e.clientY - dragRef.current.startY;
    setPosition({
      x: dragRef.current.originX + dx,
      y: dragRef.current.originY + dy,
    });
  };

  const onPointerUp = (_e: React.PointerEvent) => {
    dragRef.current = null;
  };

  return {
    position,
    draggableProps: { onPointerDown, onPointerMove, onPointerUp },
  };
};
