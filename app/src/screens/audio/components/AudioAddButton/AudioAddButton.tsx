import { useEffect, useRef, type ReactNode } from 'react';
import { Button } from '@/components/Button/Button';
import { FCProps } from '@/types/fcProps.type';
import { formatAddProgress } from '../../helper/formatAddProgress';
import './AudioAddButton.css';

type Props = {
  label: string;
  icon: ReactNode;
  progress: { current: number; total: number } | null;
  isAdding: boolean;
  onAdd: () => void;
  takesFocus?: boolean;
  onFocusTaken?: () => void;
};

export const AudioAddButton: FCProps<Props> = ({
  label,
  icon,
  progress,
  isAdding,
  onAdd,
  takesFocus = false,
  onFocusTaken,
}) => {
  const buttonRef = useRef<HTMLButtonElement | null>(null);
  const shownLabel = formatAddProgress(progress) ?? label;

  useEffect(() => {
    if (!takesFocus) return;
    buttonRef.current?.focus();
    onFocusTaken?.();
  }, [takesFocus, onFocusTaken]);

  return (
    <Button
      ref={buttonRef}
      className='audio-add-button'
      icon={icon}
      label={shownLabel}
      disabled={isAdding}
      onClick={onAdd}
    />
  );
};
