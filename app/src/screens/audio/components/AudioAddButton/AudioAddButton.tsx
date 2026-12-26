import { useEffect, useRef } from 'react';
import { PlusIcon } from 'lucide-react';
import { Button } from '@/components/Button/Button';
import { FCProps } from '@/types/fcProps.type';
import { formatAddProgress } from '../../helper/formatAddProgress';
import './AudioAddButton.css';

type Props = {
  progress: { current: number; total: number } | null;
  isAdding: boolean;
  onAdd: () => void;
  takesFocus: boolean;
  onFocusTaken: () => void;
};

export const AudioAddButton: FCProps<Props> = ({
  progress,
  isAdding,
  onAdd,
  takesFocus,
  onFocusTaken,
}) => {
  const buttonRef = useRef<HTMLButtonElement | null>(null);
  const label = formatAddProgress(progress) ?? 'Add tracks';

  useEffect(() => {
    if (!takesFocus) return;
    buttonRef.current?.focus();
    onFocusTaken();
  }, [takesFocus, onFocusTaken]);

  return (
    <Button
      ref={buttonRef}
      className='audio-add-button'
      icon={<PlusIcon />}
      label={label}
      disabled={isAdding}
      onClick={onAdd}
    />
  );
};
