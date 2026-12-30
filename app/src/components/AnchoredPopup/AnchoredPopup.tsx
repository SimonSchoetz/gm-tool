import {
  useEffect,
  useId,
  useRef,
  type CSSProperties,
  type RefObject,
} from 'react';
import { createPortal } from 'react-dom';
import type { ReactNode } from 'react';
import { FCProps } from '@/types/fcProps.type';
import { useEscapeDismiss } from '@/hooks/useEscapeDismiss';
import { cn } from '@/util/className';
import './AnchoredPopup.css';

// A popup that closes on an outside press or Escape may name the control that opened it; one that does neither has no use for it.
type Dismissal =
  | { onDismiss: () => void; openerRef?: RefObject<HTMLElement | null> }
  | { onDismiss?: never; openerRef?: never };

type Props = {
  getAnchorRect: () => DOMRect | null;
  children: ReactNode;
  zIndex?: number | null;
  side?: 'above' | 'left' | 'below-end' | 'below-start';
} & Dismissal;

export const AnchoredPopup: FCProps<Props> = ({
  getAnchorRect,
  children,
  onDismiss,
  openerRef,
  zIndex,
  side = 'above',
}) => {
  const popupRef = useRef<HTMLDivElement | null>(null);
  // One anchor name per instance: with a shared `anchor-name`, every open popup would bind to the last anchor in tree order.
  const anchorName = `--anchored-popup-${useId().replace(/[^A-Za-z0-9_-]/g, '')}`;

  const insideEventRef = useRef<Event | null>(null);
  const markInside = (event: React.MouseEvent) => {
    insideEventRef.current = event.nativeEvent;
  };

  useEffect(() => {
    if (!onDismiss) return;
    const handleMouseDown = (event: MouseEvent) => {
      if (event === insideEventRef.current) return;
      // The opener's own click toggles the popup, so closing on its mousedown would reopen it on the click.
      if (openerRef?.current?.contains(event.target as Node)) return;
      if (
        popupRef.current &&
        !popupRef.current.contains(event.target as Node)
      ) {
        onDismiss();
      }
    };
    document.addEventListener('mousedown', handleMouseDown);
    return () => {
      document.removeEventListener('mousedown', handleMouseDown);
    };
  }, [onDismiss, openerRef]);

  useEscapeDismiss(() => {
    onDismiss?.();
  }, onDismiss !== undefined);

  const rect = getAnchorRect();

  if (!rect) return;

  const anchorStyle = {
    '--anchored-popup-anchor': anchorName,
    top: rect.top,
    left: rect.left,
    width: rect.width,
    height: rect.height,
  } as CSSProperties;
  const popupStyle = {
    '--anchored-popup-anchor': anchorName,
    zIndex: zIndex ?? undefined,
  } as CSSProperties;

  // An anchor must be an element and a text selection is not one, so the popup is placed against an invisible box on the anchor's rect.
  return createPortal(
    <>
      <div
        className='anchored-popup-anchor'
        style={anchorStyle}
        aria-hidden='true'
      />
      <div
        ref={popupRef}
        className={cn('anchored-popup', `anchored-popup--${side}`)}
        style={popupStyle}
        onMouseDown={markInside}
      >
        {children}
      </div>
    </>,
    document.body,
  );
};
