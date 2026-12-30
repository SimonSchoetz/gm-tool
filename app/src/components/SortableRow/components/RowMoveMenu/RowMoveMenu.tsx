import { useEffect, useRef, type RefObject } from 'react';
import { AnchoredPopup } from '../../../AnchoredPopup/AnchoredPopup';
import { MenuOptionRow } from '../../../MenuOptionRow/MenuOptionRow';
import { PopupSurface } from '../../../PopupSurface/PopupSurface';
import { FCProps } from '@/types/fcProps.type';
import type { MoveOrders } from '@/util/getMoveOrders';
import { focusMenuEntry } from './helper/focusMenuEntry';
import { getMenuStep } from './helper/getMenuStep';
import { ROW_MOVE_ENTRIES } from './rowMoveEntries';
import './RowMoveMenu.css';

type Props = {
  rowName: string;
  moveOrders: MoveOrders;
  heading: string | null;
  zIndex: number | null;
  isOpenedByKeyboard: boolean;
  openerRef: RefObject<HTMLElement | null>;
  onChoose: (order: string[]) => void;
  onClose: () => void;
};

export const RowMoveMenu: FCProps<Props> = ({
  rowName,
  moveOrders,
  heading,
  zIndex,
  isOpenedByKeyboard,
  openerRef,
  onChoose,
  onClose,
}) => {
  const menuRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (isOpenedByKeyboard && menuRef.current) {
      focusMenuEntry(menuRef.current, 'first');
    }
  }, [isOpenedByKeyboard]);

  const getAnchorRect = () =>
    openerRef.current?.getBoundingClientRect() ?? null;

  const onDismiss = () => {
    if (menuRef.current?.contains(document.activeElement)) {
      openerRef.current?.focus();
    }
    onClose();
  };

  const onKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (event.key === 'Enter' && event.repeat) {
      event.preventDefault();
      return;
    }
    const step = getMenuStep(event.key, event.shiftKey);
    if (step === null) return;
    event.preventDefault();
    focusMenuEntry(event.currentTarget, step);
  };

  return (
    <AnchoredPopup
      getAnchorRect={getAnchorRect}
      side='below-start'
      zIndex={zIndex}
      onDismiss={onDismiss}
      openerRef={openerRef}
    >
      <PopupSurface className='row-move-menu'>
        <div
          ref={menuRef}
          role='menu'
          aria-label={`Move ${rowName}`}
          onKeyDown={onKeyDown}
        >
          {heading && (
            <div className='row-move-menu-heading label'>{heading}</div>
          )}
          {ROW_MOVE_ENTRIES.map(({ move, label, Icon }) => (
            <MenuOptionRow
              key={move}
              role='menuitem'
              label={label}
              Icon={Icon}
              disabled={moveOrders[move] === null}
              onClick={() => {
                const order = moveOrders[move];
                if (order) onChoose(order);
              }}
            />
          ))}
        </div>
      </PopupSurface>
    </AnchoredPopup>
  );
};
