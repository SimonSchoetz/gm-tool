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
  // The control that was focused when the dialog opened, null once the dialog is confirmed.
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
    // Blurred before the caller runs, so its own focus call wins, and before the closing transition: the dialog stays rendered for it, and a focused CONFIRM would take an Enter still held down and confirm again.
    if (document.activeElement instanceof HTMLElement) {
      document.activeElement.blur();
    }
    dialog?.onDeletionConfirm();
    setPopupState('closed');
  };

  // Closing without confirming (Escape, the overlay) hands the focus back to the opener while it is still in the document; an opener that is gone, such as an entry of a closed menu, leaves the focus where the blur put it.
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
