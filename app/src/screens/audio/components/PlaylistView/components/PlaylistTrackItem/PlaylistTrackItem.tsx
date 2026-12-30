import { useEffect, useRef } from 'react';
import { Pause as PauseIcon, Play as PlayIcon, X as XIcon } from 'lucide-react';
import type { AudioTrack } from '@db/audio-track';
import { shownTrackName } from '@domain/audio-tracks';
import { ClickableIcon } from '@/components/ClickableIcon/ClickableIcon';
import { SortableRow } from '@/components/SortableRow';
import { useAudioPlayer } from '@/providers/AudioPlayerProvider';
import { FCProps } from '@/types/fcProps.type';
import { cn } from '@/util/className';
import { formatDuration } from '@/util/formatDuration';
import type { MoveOrders } from '@/util/getMoveOrders';
import { getPlayPauseLabel } from '@/util/getPlayPauseLabel';
import { LoadedRowFill } from '../../../LoadedRowFill/LoadedRowFill';
import './PlaylistTrackItem.css';

type Props = {
  track: AudioTrack;
  playlistId: string;
  playlistName: string;
  // The track a start of the playlist begins with, when it starts with its first.
  isStart: boolean;
  moveOrders: MoveOrders;
  onMove: (orderedIds: string[]) => void;
  onRemove: (track: AudioTrack) => void;
  takesFocus: boolean;
  onFocusTaken: () => void;
};

export const PlaylistTrackItem: FCProps<Props> = ({
  track,
  playlistId,
  playlistName,
  isStart,
  moveOrders,
  onMove,
  onRemove,
  takesFocus,
  onFocusTaken,
}) => {
  const {
    playlistId: playlistInBar,
    loadedTrackId,
    isPlaying,
    pressPlaylistTrack,
  } = useAudioPlayer();
  const removeRef = useRef<HTMLButtonElement | null>(null);
  const name = shownTrackName(track.name);
  const length = formatDuration(track.duration_ms);
  const isLoadedTrack =
    playlistInBar === playlistId && loadedTrackId === track.id;
  const isPlayingTrack = isLoadedTrack && isPlaying;
  const playIcon = isPlayingTrack ? <PauseIcon /> : <PlayIcon />;
  const playLabel = `${getPlayPauseLabel(isPlayingTrack)} ${name}`;
  const removeIcon = <XIcon />;

  useEffect(() => {
    if (!takesFocus) return;
    removeRef.current?.focus();
    onFocusTaken();
  }, [takesFocus, onFocusTaken]);

  const onPlayClick = () => {
    pressPlaylistTrack(playlistId, track.id);
  };

  const onRemoveClick = (event: React.MouseEvent<HTMLButtonElement>) => {
    event.currentTarget.focus();
    onRemove(track);
  };

  return (
    <SortableRow
      sortableId={track.id}
      rowName={name}
      handleLook='soft'
      className={cn(
        'playlist-track-item',
        isLoadedTrack && 'playlist-track-item--loaded',
      )}
      aria-current={isLoadedTrack}
      moveOrders={moveOrders}
      menuHeading={null}
      menuZIndex={null}
      onMove={onMove}
    >
      {isLoadedTrack && <LoadedRowFill storedDurationMs={track.duration_ms} />}
      <ClickableIcon
        className='playlist-track-item-play'
        icon={playIcon}
        isActive={isLoadedTrack}
        label={playLabel}
        type='button'
        onClick={onPlayClick}
      />
      <span className='playlist-track-item-name clip-text' title={name}>
        {name}
      </span>
      {isStart && <span className='playlist-track-item-start'>Start</span>}
      <span className='playlist-track-item-length'>{length}</span>
      <ClickableIcon
        ref={removeRef}
        className='playlist-track-item-remove'
        icon={removeIcon}
        variant='danger'
        isActive={isLoadedTrack}
        label={`Remove ${name} from ${playlistName}`}
        type='button'
        onClick={onRemoveClick}
      />
    </SortableRow>
  );
};
