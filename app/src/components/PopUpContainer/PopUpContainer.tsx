import { useEffect, Dispatch, SetStateAction, useState } from 'react';
import { HtmlProps } from '@/types/htmlProps.type';
import { useEscapeDismiss } from '@/hooks/useEscapeDismiss';
import { cn } from '@/util/className';
import './PopUpContainer.css';

type Props = {
  state: 'open' | 'closed';
  setState: Dispatch<SetStateAction<'open' | 'closed'>>;
  label?: string;
} & HtmlProps<'div'>;

const PopUpContainer = ({
  state,
  setState,
  label = 'Popup dialog',
  className = '',
  children,
  ...props
}: Props) => {
  const [isOpen, setIsOpen] = useState(state === 'open');
  const isClosing = state === 'closed';

  // `isOpen` is a timed state the prop alone cannot give: the dialog stays rendered for the 500ms of its closing transition after `state` goes 'closed'.
  useEffect(() => {
    if (state === 'open') {
      setIsOpen(true); // eslint-disable-line react-hooks/set-state-in-effect
    } else {
      const timeoutId = setTimeout(() => {
        setIsOpen(false);
      }, 500);

      return () => {
        clearTimeout(timeoutId);
      };
    }
  }, [state]);

  // Gated on `state`, not on `isOpen`, which stays true through the closing transition: a closing dialog would still be the topmost popup and swallow the next Escape.
  useEscapeDismiss(() => {
    setState('closed');
  }, state === 'open');

  const handleOverlayClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (e.target === e.currentTarget) {
      setState('closed');
    }
  };

  if (!isOpen) return;

  return (
    <div
      className={cn(
        'popup-background',
        isClosing && 'popup-background--closing',
      )}
      onClick={handleOverlayClick}
      role='dialog'
      aria-modal='true'
      aria-label={label}
    >
      <div
        className={cn(
          'popup-content',
          isClosing && 'popup-content--closing',
          className,
        )}
        {...props}
      >
        {children}
      </div>
    </div>
  );
};

export default PopUpContainer;
