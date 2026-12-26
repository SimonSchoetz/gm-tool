import { useState, useEffect, useRef, ReactNode } from 'react';
import { createPortal } from 'react-dom';
import PopUpContainer from '@/components/PopUpContainer/PopUpContainer';
import { DeleteDialog } from '@/components/DeleteDialog/DeleteDialog';
import type { FCProps } from '@/types/fcProps.type';
import { DeleteDialogContext } from './DeleteDialogContext';

type Props = { children: ReactNode };

type DeleteDialogProps = React.ComponentProps<typeof DeleteDialog>;

export const DeleteDialogProvider: FCProps<Props> = ({ children }) => {
  const [dialog, setDialog] = useState<DeleteDialogProps | null>(null);
  const [popupState, setPopupState] = useState<'open' | 'closed'>('closed');

  // Counts the openings: it keys `DeleteDialog`, because a second opening within the closing transition keeps the old dialog mounted, which would neither take the focus again nor drop the text typed into it.
  const [openingCount, setOpeningCount] = useState(0);
  const openerRef = useRef<HTMLElement | null>(null);

  const openDeleteDialog = (props: DeleteDialogProps) => {
    const active = document.activeElement;
    openerRef.current =
      active instanceof HTMLElement && active !== document.body ? active : null;
    setDialog(props);
    setOpeningCount((count) => count + 1);
    setPopupState('open');
  };

  const onDeletionConfirm = () => {
    openerRef.current = null;
    if (document.activeElement instanceof HTMLElement) {
      document.activeElement.blur();
    }
    dialog?.onDeletionConfirm();
    setPopupState('closed');
  };

  useEffect(() => {
    if (popupState !== 'closed') return;
    const opener = openerRef.current;
    openerRef.current = null;
    if (opener === null) return;
    if (document.activeElement instanceof HTMLElement) {
      document.activeElement.blur();
    }
    if (opener.isConnected) opener.focus();
  }, [popupState]);

  useEffect(() => {
    if (popupState === 'closed') {
      const timeout = setTimeout(() => {
        setDialog(null);
      }, 500);
      return () => {
        clearTimeout(timeout);
      };
    }
  }, [popupState]);

  const contextValue = { openDeleteDialog };

  return (
    <>
      <DeleteDialogContext.Provider value={contextValue}>
        {children}
      </DeleteDialogContext.Provider>
      {dialog !== null &&
        createPortal(
          <PopUpContainer state={popupState} setState={setPopupState}>
            <DeleteDialog
              key={openingCount}
              {...dialog}
              onDeletionConfirm={onDeletionConfirm}
            />
          </PopUpContainer>,
          document.body,
        )}
    </>
  );
};
