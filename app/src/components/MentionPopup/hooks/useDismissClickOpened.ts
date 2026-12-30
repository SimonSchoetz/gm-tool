import { useEffect } from 'react';
import { useEscapeDismiss } from '@/hooks/useEscapeDismiss';
import { useInsideEventMark } from '@/hooks/useInsideEventMark';

type Args = {
  isActive: boolean;
  anchorEntityId: string;
  onDismiss: () => void;
};

export const useDismissClickOpened = ({
  isActive,
  anchorEntityId,
  onDismiss,
}: Args): { markInside: (event: React.MouseEvent) => void } => {
  const { markInside, isMarkedInside } = useInsideEventMark();

  useEffect(() => {
    if (!isActive) return;

    const handleClick = (event: MouseEvent) => {
      if (isMarkedInside(event)) return;
      const isOnOwnBadge =
        event.target instanceof Element &&
        event.target
          .closest('[data-mention-anchor]')
          ?.getAttribute('data-mention-anchor') === anchorEntityId;
      if (isOnOwnBadge) return;
      onDismiss();
    };

    document.addEventListener('click', handleClick);
    return () => {
      document.removeEventListener('click', handleClick);
    };
  }, [isActive, anchorEntityId, onDismiss, isMarkedInside]);

  useEscapeDismiss(onDismiss, isActive);

  return { markInside };
};
