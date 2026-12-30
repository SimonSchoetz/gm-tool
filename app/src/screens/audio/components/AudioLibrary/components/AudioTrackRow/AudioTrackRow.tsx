import { useEffect, useRef } from 'react';
import {
  Pause as PauseIcon,
  Play as PlayIcon,
  Trash2 as Trash2Icon,
} from 'lucide-react';
import type { AudioTrack } from '@db/audio-track';
import { shownTrackName } from '@domain/audio-tracks';
import { shownPlaylistName } from '@domain/playlists';
import { getDateString } from '@util';
import { ClickableIcon } from '@/components/ClickableIcon/ClickableIcon';
import { Input } from '@/components/Input/Input';
import { useAudioTracks, usePlaylists } from '@/data-access-layer';
import { useSyncedInputValue } from '@/hooks/useSyncedInputValue';
import { useTypographicInput } from '@/hooks/useTypographicInput';
import { useAudioPlayer } from '@/providers/AudioPlayerProvider';
import { useDeleteDialog } from '@/providers/DeleteDialogProvider';
import { FCProps } from '@/types/fcProps.type';
import { blurOnEnter } from '@/util/blurOnEnter';
import { cn } from '@/util/className';
import { formatDuration } from '@/util/formatDuration';
import { getPlayPauseLabel } from '@/util/getPlayPauseLabel';
import { LoadedRowFill } from '../../../LoadedRowFill/LoadedRowFill';
import { TrackPlaylistsButton } from './components/TrackPlaylistsButton/TrackPlaylistsButton';
import { getDeleteTrackMessage } from './helper/getDeleteTrackMessage';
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
  const { playlists } = usePlaylists();
  const { openDeleteDialog } = useDeleteDialog();
  const { loadedTrackId, isPlaying, pressTrack } = useAudioPlayer();
  const deleteRef = useRef<HTMLButtonElement | null>(null);
  // The stored name, not the shown one: a blank name shows as the placeholder, but the field holds what the user typed.
  const { value, setValue, focusProps } = useSyncedInputValue(track.name ?? '');
  const { inputRef, handleChange } = useTypographicInput(value, (typed) => {
    setValue(typed);
    updateTrack(track.id, { name: typed });
  });
  const added = getDateString(track.created_at);
  const length = formatDuration(track.duration_ms);
  const displayName = shownTrackName(track.name);
  const isLoadedTrack = loadedTrackId === track.id;
  const isPlayingTrack = isLoadedTrack && isPlaying;
  const playIcon = isPlayingTrack ? <PauseIcon /> : <PlayIcon />;
  const playLabel = `${getPlayPauseLabel(isPlayingTrack)} ${displayName}`;
  const emptyNamePlaceholder = shownTrackName(null);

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

  const onButtonMouseDown = (event: React.MouseEvent<HTMLButtonElement>) => {
    event.preventDefault();
  };

  const onPlayClick = () => {
    pressTrack(track.id);
  };

  const onDeleteClick = (event: React.MouseEvent<HTMLButtonElement>) => {
    event.currentTarget.focus();
    const playlistNames = playlists
      .filter(({ trackIds }) => trackIds.includes(track.id))
      .map((playlist) => shownPlaylistName(playlist.name));
    openDeleteDialog({
      name: displayName,
      oneClickConfirm: true,
      message: getDeleteTrackMessage(playlistNames),
      onDeletionConfirm: () => {
        onDelete(track.id);
      },
    });
  };

  return (
    <li
      className={cn(
        'audio-track-row',
        isLoadedTrack && 'audio-track-row--loaded',
      )}
      aria-current={isLoadedTrack}
    >
      {isLoadedTrack && <LoadedRowFill storedDurationMs={track.duration_ms} />}
      <ClickableIcon
        className='audio-track-row-play'
        icon={playIcon}
        isActive={isLoadedTrack}
        label={playLabel}
        type='button'
        onMouseDown={onButtonMouseDown}
        onClick={onPlayClick}
      />
      <Input
        ref={inputRef}
        className='audio-track-row-name'
        aria-label='Track name'
        placeholder={emptyNamePlaceholder}
        value={value}
        onChange={handleChange}
        onFocus={onFocus}
        onBlur={onBlur}
        onKeyDown={blurOnEnter}
      />
      <span className='audio-track-row-added'>{added}</span>
      <span className='audio-track-row-length'>{length}</span>
      <TrackPlaylistsButton
        trackId={track.id}
        trackName={displayName}
        isRowLoaded={isLoadedTrack}
      />
      <ClickableIcon
        ref={deleteRef}
        className='audio-track-row-delete'
        icon={<Trash2Icon />}
        variant='danger'
        isActive={isLoadedTrack}
        label={`Delete ${displayName}`}
        type='button'
        onMouseDown={onButtonMouseDown}
        onClick={onDeleteClick}
      />
    </li>
  );
};
