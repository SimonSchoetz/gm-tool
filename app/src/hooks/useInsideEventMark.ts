import { useRef } from 'react';

export const useInsideEventMark = (): {
  markInside: (event: React.MouseEvent) => void;
  isMarkedInside: (event: Event) => boolean;
} => {
  const insideEventRef = useRef<Event | null>(null);

  const markInside = (event: React.MouseEvent) => {
    insideEventRef.current = event.nativeEvent;
  };

  const isMarkedInside = (event: Event) => event === insideEventRef.current;

  return { markInside, isMarkedInside };
};
