import { useEffect, useRef, useState } from 'react';
import { CSS } from '@dnd-kit/utilities';
import { useSortable } from '@dnd-kit/sortable';
import { LIGHT_ABOVE_CHILDREN_CLASS, useBorderFx } from '@/hooks/useBorderFx';
import { HtmlProps } from '@/types/htmlProps.type';
import { cn } from '@/util/className';
import type { MoveOrders } from '@/util/getMoveOrders';
import { RowMoveMenu } from './components/RowMoveMenu';
import { getNextOpener, type MenuOpener } from './helper/getNextOpener';
import './SortableRow.css';

type Props = {
  sortableId: string;
  rowName: string;
  handleLook: 'soft' | 'solid';
  moveOrders: MoveOrders;
  menuHeading: string | null;
  menuZIndex: number | null;
  onMove: (orderedIds: string[]) => void;
} & Omit<HtmlProps<'div'>, 'ref'>;

export const SortableRow = ({
  sortableId,
  rowName,
  handleLook,
  moveOrders,
  menuHeading,
  menuZIndex,
  onMove,
  className,
  style,
  children,
  ...props
}: Props) => {
  const {
    attributes,
    listeners,
    setNodeRef,
    setActivatorNodeRef,
    transform,
    transition,
    isDragging,
    items,
  } = useSortable({ id: sortableId });
  const borderRef = useBorderFx<HTMLDivElement>('full', setNodeRef);
  const handleLabel = `Reorder ${rowName}`;

  const [openedBy, setOpenedBy] = useState<MenuOpener | null>(null);
  const handleRef = useRef<HTMLDivElement | null>(null);
  const draggedSincePressRef = useRef(false);
  const scrollRequestedRef = useRef(false);

  if (isDragging && openedBy !== null) {
    setOpenedBy(null);
  }

  useEffect(() => {
    if (isDragging) draggedSincePressRef.current = true;
  }, [isDragging]);

  // Joined, since the queue passes a new `items` array on every render; a move of a block can leave this row's own index unchanged.
  const order = items.join();
  useEffect(() => {
    if (!scrollRequestedRef.current) return;
    scrollRequestedRef.current = false;
    handleRef.current?.scrollIntoView({ block: 'nearest' });
  }, [order]);

  const setHandleRef = (node: HTMLDivElement | null) => {
    handleRef.current = node;
    setActivatorNodeRef(node);
  };

  const onHandlePointerDown = () => {
    draggedSincePressRef.current = false;
  };

  const onHandleClick = (event: React.MouseEvent) => {
    event.stopPropagation();
    setOpenedBy(
      getNextOpener(openedBy, {
        clickCount: event.detail,
        isDragging,
        draggedSincePress: draggedSincePressRef.current,
      }),
    );
  };

  const onHandleKeyDown = (event: React.KeyboardEvent) => {
    if (event.key !== 'Enter' || event.repeat || isDragging) return;
    event.preventDefault();
    setOpenedBy(
      getNextOpener(openedBy, {
        clickCount: 0,
        isDragging,
        draggedSincePress: false,
      }),
    );
  };

  const onChoose = (orderedIds: string[]) => {
    scrollRequestedRef.current = openedBy === 'keyboard';
    setOpenedBy(null);
    handleRef.current?.focus();
    onMove(orderedIds);
  };

  const onClose = () => {
    setOpenedBy(null);
  };

  return (
    <>
      <div
        ref={borderRef}
        className={cn(
          'sortable-row',
          `sortable-row--${handleLook}-handle`,
          LIGHT_ABOVE_CHILDREN_CLASS,
          className,
        )}
        style={{
          ...style,
          transform: CSS.Transform.toString(transform),
          transition,
        }}
        {...props}
      >
        <div
          ref={setHandleRef}
          className='sortable-row-handle content-center'
          {...attributes}
          {...listeners}
          aria-label={handleLabel}
          aria-haspopup='menu'
          aria-expanded={openedBy !== null}
          onPointerDownCapture={onHandlePointerDown}
          onKeyDownCapture={onHandleKeyDown}
          onClick={onHandleClick}
        >
          ⠿
        </div>
        {children}
      </div>
      {openedBy && (
        <RowMoveMenu
          rowName={rowName}
          moveOrders={moveOrders}
          heading={menuHeading}
          zIndex={menuZIndex}
          isOpenedByKeyboard={openedBy === 'keyboard'}
          openerRef={handleRef}
          onChoose={onChoose}
          onClose={onClose}
        />
      )}
    </>
  );
};
