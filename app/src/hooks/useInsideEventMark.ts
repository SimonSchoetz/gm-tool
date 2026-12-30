import { useRef } from 'react';

export const useInsideEventMark = (): {
  markInside: (event: React.MouseEvent) => void;
  isMarkedInside: (event: Event) => boolean;
} => {
  // React's root listener runs before the document listener, so an inside press or click is marked before the listener sees it; comparing the event (not a flag) cannot go stale when an event never reaches document.
  const insideEventRef = useRef<Event | null>(null);

  const markInside = (event: React.MouseEvent) => {
    insideEventRef.current = event.nativeEvent;
  };

  const isMarkedInside = (event: Event) => event === insideEventRef.current;

  return { markInside, isMarkedInside };
};
