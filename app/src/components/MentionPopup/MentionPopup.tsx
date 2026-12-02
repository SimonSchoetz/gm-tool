import { useRef } from 'react';
import { useNavigate } from '@tanstack/react-router';
import { ErrorBoundary } from 'react-error-boundary';
import { cn } from '@/util/className';
import { buildEntityPath } from '@domain';
import { useMentionEntityData } from '@/data-access-layer';
import { useDraggable } from '@/hooks/useDraggable';
import { useClampedPosition } from './hooks/useClampedPosition';
import { useDismissClickOpened } from './hooks/useDismissClickOpened';
import { GlassPanel } from '../GlassPanel/GlassPanel';
import { MentionPopupHeader } from './components/MentionPopupHeader/MentionPopupHeader';
import { MentionPopupHeaderContext } from './MentionPopupHeaderContext';
import { MentionPopupContent } from './components/MentionPopupContent';
import { DeletedMentionContent } from './components/DeletedMentionContent/DeletedMentionContent';
import { FCProps } from '@/types/fcProps.type';
import type { PopupPlacement, PopupPosition } from './types/popup.type';
import './MentionPopup.css';

export type PopupMode = 'hover' | 'click' | 'pinned';

type Props = {
  entityId: string;
  entityType: string;
  adventureId: string | null;
  name: string;
  position: PopupPosition;
  placement: PopupPlacement;
  zIndex?: number;
  mode: PopupMode;
  onRemove: () => void;
  onPin?: () => void;
  onPositionChange?: (pos: PopupPosition) => void;
  onBringToFront?: () => void;
  onMouseEnterBridge?: () => void;
  onMouseLeaveBridge?: () => void;
};

export const MentionPopup: FCProps<Props> = ({
  entityId,
  entityType,
  adventureId,
  name,
  position,
  placement,
  zIndex,
  mode,
  onRemove,
  onPin,
  onPositionChange,
  onBringToFront,
  onMouseEnterBridge,
  onMouseLeaveBridge,
}) => {
  const { deleted } = useMentionEntityData(entityId, entityType);

  const { position: dragPosition, draggableProps } = useDraggable(
    position,
    onPositionChange,
    // eslint-disable-next-line react-hooks/immutability -- read only at pointer-down, after the render that declares clampedPosition has completed; the clamp is derived from this hook's output, so it cannot be declared first
    () => clampedPosition,
  );

  const popupRef = useRef<HTMLDivElement>(null);
  const clampedPosition = useClampedPosition(popupRef, dragPosition, placement);

  const { markInside } = useDismissClickOpened({
    isActive: mode === 'click',
    anchorEntityId: entityId,
    onDismiss: onRemove,
  });

  const navigate = useNavigate();

  const handleNavigate = () => {
    const path = buildEntityPath(entityType, entityId, adventureId);
    onRemove();
    void navigate({ to: path });
  };

  const handlePin = () => {
    onPin?.();
  };

  const handleMouseLeave = () => {
    onMouseLeaveBridge?.();
    if (mode === 'hover') {
      onRemove();
    }
  };

  const headerContextValue = {
    name,
    isPinned: mode === 'pinned',
    zIndex: zIndex ?? null,
    draggableProps,
    onPin: handlePin,
    onRemove,
    onNavigate: handleNavigate,
  };

  return (
    <GlassPanel
      ref={popupRef}
      intensity='bright'
      className={cn('mention-popup', `mention-popup--${placement}`)}
      style={
        {
          '--rt-mention-pop-up-x': `${clampedPosition.x}px`,
          '--rt-mention-pop-up-y': `${clampedPosition.y}px`,
          ...(zIndex !== undefined && { zIndex }),
        } as React.CSSProperties
      }
      onMouseEnter={onMouseEnterBridge}
      onMouseLeave={handleMouseLeave}
      onMouseDown={onBringToFront}
      onClick={markInside}
    >
      {deleted ? (
        <DeletedMentionContent entityType={entityType} />
      ) : (
        <MentionPopupHeaderContext.Provider value={headerContextValue}>
          <ErrorBoundary
            fallback={
              <>
                <MentionPopupHeader />
                <DeletedMentionContent entityType={entityType} />
              </>
            }
          >
            <MentionPopupContent
              entityId={entityId}
              entityType={entityType}
              adventureId={adventureId}
            />
          </ErrorBoundary>
        </MentionPopupHeaderContext.Provider>
      )}
    </GlassPanel>
  );
};
