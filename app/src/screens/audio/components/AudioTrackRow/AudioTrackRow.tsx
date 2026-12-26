import { useEffect, useRef } from 'react';
import { Trash2Icon } from 'lucide-react';
import type { AudioTrack } from '@db/audio-track';
import { ClickableIcon } from '@/components/ClickableIcon/ClickableIcon';
import { Input } from '@/components/Input/Input';
import { useAudioTracks } from '@/data-access-layer';
import { useSyncedInputValue } from '@/hooks/useSyncedInputValue';
import { useTypographicInput } from '@/hooks/useTypographicInput';
import { useDeleteDialog } from '@/providers/DeleteDialogProvider';
import { FCProps } from '@/types/fcProps.type';
import { blurOnEnter } from '@/util/blurOnEnter';
import { formatTrackLength } from '../../helper/formatTrackLength';
import { getTrackDisplayName } from '../../helper/getTrackDisplayName';
import './AudioTrackRow.css';

type Props = {
  track: AudioTrack;
  onNameFocus: (track: AudioTrack) => void;
  onNameBlur: (trackId: string) => void;
  onDelete: (trackId: string) => void;
  takesFocus: boolean;
  onFocusTaken: () => void;
};

export const AudioTrackRow: FCProps<Props> = ({
  track,
  onNameFocus,
  onNameBlur,
  onDelete,
  takesFocus,
  onFocusTaken,
}) => {
  const { updateTrack } = useAudioTracks();
  const { openDeleteDialog } = useDeleteDialog();
  const deleteRef = useRef<HTMLButtonElement | null>(null);
  // The stored name, not the shown one: a blank name shows as the placeholder, but the field holds what the user typed.
  const { value, setValue, focusProps } = useSyncedInputValue(track.name ?? '');
  const { inputRef, handleChange } = useTypographicInput(value, (typed) => {
    setValue(typed);
    updateTrack(track.id, { name: typed });
  });
  const length = formatTrackLength(track.duration_ms);
  const displayName = getTrackDisplayName(track);

  useEffect(() => {
    if (!takesFocus) return;
    deleteRef.current?.focus();
    onFocusTaken();
  }, [takesFocus, onFocusTaken]);

  const onFocus = () => {
    focusProps.onFocus();
    onNameFocus(track);
  };

  const onBlur = () => {
    focusProps.onBlur();
    onNameBlur(track.id);
  };

  // A press on the trash must not take the focus from where it is: a row that moved between the press and the release would put another row's trash under the pointer.
  const onDeleteMouseDown = (event: React.MouseEvent<HTMLButtonElement>) => {
    event.preventDefault();
  };

  // The prevented mouse down leaves the focus elsewhere and the dialog gives the focus back to the element that was focused when it opened, so the trash takes it first.
  const onDeleteClick = (event: React.MouseEvent<HTMLButtonElement>) => {
    event.currentTarget.focus();
    openDeleteDialog({
      name: displayName,
      oneClickConfirm: true,
      onDeletionConfirm: () => {
        onDelete(track.id);
      },
    });
  };

  return (
    <li className='audio-track-row'>
      <Input
        ref={inputRef}
        className='audio-track-row-name'
        aria-label='Track name'
        placeholder='Untitled Track'
        value={value}
        onChange={handleChange}
        onFocus={onFocus}
        onBlur={onBlur}
        onKeyDown={blurOnEnter}
      />
      <span className='audio-track-row-length'>{length}</span>
      <ClickableIcon
        ref={deleteRef}
        className='audio-track-row-delete'
        icon={<Trash2Icon />}
        variant='danger'
        label={`Delete ${displayName}`}
        type='button'
        onMouseDown={onDeleteMouseDown}
        onClick={onDeleteClick}
      />
    </li>
  );
};
