import { useEffect, useRef, type ReactNode } from 'react';
import { useParams } from '@tanstack/react-router';
import { Button } from '@/components/Button/Button';
import { useAddAudioTracks } from '@/data-access-layer';
import { FCProps } from '@/types/fcProps.type';
import { formatAddProgress } from '../../helper/formatAddProgress';
import './AudioAddButton.css';

type Props = {
  label: string;
  icon: ReactNode;
  takesFocus?: boolean;
  onFocusTaken?: () => void;
};

export const AudioAddButton: FCProps<Props> = ({
  label,
  icon,
  takesFocus = false,
  onFocusTaken,
}) => {
  const { playlistId = null } = useParams({ strict: false });
  const { progress, isAdding, addTracks } = useAddAudioTracks(playlistId);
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
      onClick={addTracks}
    />
  );
};
