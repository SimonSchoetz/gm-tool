import { useEffect, useRef } from 'react';
import { Pause as PauseIcon, Play as PlayIcon, X as XIcon } from 'lucide-react';
import type { AudioTrack } from '@db/audio-track';
import { shownTrackName } from '@domain/audio-tracks';
import { shownPlaylistName } from '@domain/playlists';
import { ClickableIcon } from '@/components/ClickableIcon/ClickableIcon';
import { ListTint } from '@/components/ListTint/ListTint';
import { SortableRow } from '@/components/SortableRow';
import { useAudioPlayer } from '@/providers/AudioPlayerProvider';
import { FCProps } from '@/types/fcProps.type';
import { cn } from '@/util/className';
import { formatDuration } from '@/util/formatDuration';
import type { MoveOrders } from '@/util/getMoveOrders';
import { getPlayPauseLabel } from '@/util/getPlayPauseLabel';
import { LoadedRowFill } from '../../../../../LoadedRowFill/LoadedRowFill';
import { useRoutedPlaylist } from '@/hooks/useRoutedPlaylist';
import './PlaylistTrackItem.css';

type Props = {
  track: AudioTrack;
  isStart: boolean;
  moveOrders: MoveOrders;
  onMove: (orderedIds: string[]) => void;
  onRemove: (track: AudioTrack) => void;
  takesFocus: boolean;
  onFocusTaken: () => void;
};

export const PlaylistTrackItem: FCProps<Props> = ({
  track,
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
  const playlist = useRoutedPlaylist();
  const removeRef = useRef<HTMLButtonElement | null>(null);
  const name = shownTrackName(track.name);
  const length = formatDuration(track.duration_ms);
  const isLoadedTrack =
    playlistInBar === playlist?.id && loadedTrackId === track.id;
  const isPlayingTrack = isLoadedTrack && isPlaying;
  const playIcon = isPlayingTrack ? <PauseIcon /> : <PlayIcon />;
  const playLabel = `${getPlayPauseLabel(isPlayingTrack)} ${name}`;
  const removeIcon = <XIcon />;

  useEffect(() => {
    if (!takesFocus) return;
    removeRef.current?.focus();
    onFocusTaken();
  }, [takesFocus, onFocusTaken]);

  if (playlist === null) return;

  const playlistName = shownPlaylistName(playlist.name);

  const onPlayClick = () => {
    pressPlaylistTrack(playlist.id, track.id);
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
      {isStart && (
        <ListTint color={playlist.color}>
          <span className='playlist-track-item-start'>Start</span>
        </ListTint>
      )}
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
