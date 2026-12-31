import { useRef, useState } from 'react';
import { useNavigate, useParams } from '@tanstack/react-router';
import {
  ListPlus as ListPlusIcon,
  Trash2 as Trash2Icon,
  Upload as UploadIcon,
} from 'lucide-react';
import type { AudioTrack } from '@db/audio-track';
import { shownTrackName } from '@domain/audio-tracks';
import { shownPlaylistName } from '@domain/playlists';
import { Button } from '@/components/Button/Button';
import { ClickableIcon } from '@/components/ClickableIcon/ClickableIcon';
import { FramedPlayButton } from '@/components/FramedPlayButton/FramedPlayButton';
import { ListTint } from '@/components/ListTint/ListTint';
import {
  useAddAudioTracks,
  useAudioTracks,
  usePlaylists,
} from '@/data-access-layer';
import { useAudioPlayer } from '@/providers/AudioPlayerProvider';
import { useDeleteDialog } from '@/providers/DeleteDialogProvider';
import { blurOnEnter } from '@/util/blurOnEnter';
import { ScreensNameInput } from '../../../components/ScreensNameInput/ScreensNameInput';
import { getFocusAfterRemoval } from '../../helper/getFocusAfterRemoval';
import { AudioAddButton } from '../AudioAddButton/AudioAddButton';
import { AudioAddStatus } from '../AudioAddStatus';
import { AddFromLibraryDialog } from './components/AddFromLibraryDialog';
import { PlaylistSettings } from './components/PlaylistSettings';
import { PlaylistTracks } from './components/PlaylistTracks';
import { getPlaylistSummary } from './helper/getPlaylistSummary';
import { getPlaylistTracks } from './helper/getPlaylistTracks';
import { useRoutedPlaylist } from './hooks/useRoutedPlaylist';
import './PlaylistView.css';

export const PlaylistView = () => {
  const { playlistId = null } = useParams({ strict: false });
  const { updateNameAndColor, deletePlaylist, removeTrack } = usePlaylists();
  const { tracks } = useAudioTracks();
  const {
    progress,
    failures,
    pickedTotal,
    isAdding,
    addTracks: uploadTracks,
    dismissFailures,
  } = useAddAudioTracks(playlistId);
  const { openDeleteDialog } = useDeleteDialog();
  const {
    playlistId: playlistInBar,
    isPlaying,
    toggle,
    startPlaylist,
  } = useAudioPlayer();
  const navigate = useNavigate();
  const fromLibraryRef = useRef<HTMLButtonElement | null>(null);
  const [openCount, setOpenCount] = useState(0);
  const [focusedTrackId, setFocusedTrackId] = useState<string | null>(null);
  const playlist = useRoutedPlaylist();

  if (playlist === null) return;

  const name = shownPlaylistName(playlist.name);
  const emptyNamePlaceholder = shownPlaylistName(null);
  const members = getPlaylistTracks(playlist.trackIds, tracks);
  const summary = getPlaylistSummary(members);
  const trashIcon = <Trash2Icon />;
  const fromLibraryIcon = <ListPlusIcon />;
  const uploadIcon = <UploadIcon />;
  const isInBar = playlistInBar === playlist.id;
  const isPlayingThis = isInBar && isPlaying;
  const deleteMessage = [
    'Its tracks stay under All tracks.',
    isPlayingThis && 'It is playing now, so the music stops.',
  ]
    .filter(Boolean)
    .join(' ');

  const onPlayClick = () => {
    if (isInBar) {
      toggle();
    } else {
      startPlaylist(playlist.id);
    }
  };

  const onRename = (value: string) => {
    updateNameAndColor(playlist.id, { name: value });
  };

  const deleteAndLeave = async () => {
    await deletePlaylist(playlist.id);
    await navigate({ to: '/audio/tracks' });
  };

  const onDeleteClick = (event: React.MouseEvent<HTMLButtonElement>) => {
    event.currentTarget.focus();
    openDeleteDialog({
      name,
      oneClickConfirm: true,
      message: deleteMessage,
      onDeletionConfirm: () => {
        void deleteAndLeave();
      },
    });
  };

  const focusFromLibrary = () => {
    fromLibraryRef.current?.focus();
  };

  const onPickClick = () => {
    setOpenCount((count) => count + 1);
  };

  const removeAndFocus = async (trackId: string) => {
    const target = getFocusAfterRemoval(members, trackId);
    await removeTrack(playlist.id, trackId);
    if (target.kind === 'fallback') {
      focusFromLibrary();
    } else {
      setFocusedTrackId(target.trackId);
    }
  };

  const onRemove = (track: AudioTrack) => {
    const trackName = shownTrackName(track.name);
    openDeleteDialog({
      name: trackName,
      action: 'remove',
      oneClickConfirm: true,
      message: `Are you sure you want to remove ${trackName} from ${name}? It stays under All tracks.`,
      onDeletionConfirm: () => {
        void removeAndFocus(track.id);
      },
    });
  };

  const onFocusTaken = () => {
    setFocusedTrackId(null);
  };

  return (
    <div className='playlist-view'>
      <div className='playlist-view-header'>
        <ListTint color={playlist.color}>
          <FramedPlayButton
            isPlaying={isPlayingThis}
            disabled={members.length === 0}
            onClick={onPlayClick}
            subject={name}
          />
        </ListTint>
        <ScreensNameInput
          initValue={playlist.name ?? ''}
          onCommit={onRename}
          aria-label='Playlist name'
          placeholder={emptyNamePlaceholder}
          onKeyDown={blurOnEnter}
        />
        <ClickableIcon
          className='playlist-view-delete'
          icon={trashIcon}
          variant='danger'
          label={`Delete ${name}`}
          type='button'
          onClick={onDeleteClick}
        />
      </div>
      <div className='playlist-view-actions'>
        <Button
          ref={fromLibraryRef}
          className='playlist-view-from-library'
          icon={fromLibraryIcon}
          label='From library'
          onClick={onPickClick}
        />
        <AudioAddButton
          label='Upload files'
          icon={uploadIcon}
          progress={progress}
          isAdding={isAdding}
          onAdd={uploadTracks}
        />
        <span className='playlist-view-summary'>{summary}</span>
      </div>
      <AudioAddStatus
        progress={progress}
        failures={failures}
        pickedTotal={pickedTotal}
        onDismiss={dismissFailures}
      />
      <div className='playlist-view-body scroll-edge-fade scroll-edge-fade--shadow-gutter'>
        <PlaylistSettings />
        {members.length > 0 ? (
          <PlaylistTracks
            onRemove={onRemove}
            focusedTrackId={focusedTrackId}
            onFocusTaken={onFocusTaken}
          />
        ) : (
          <div className='playlist-view-empty'>
            <p>No tracks in this playlist yet.</p>
            <p>
              Pick saved tracks or upload new files. Uploads are saved to the
              library too.
            </p>
          </div>
        )}
      </div>
      {openCount > 0 && (
        <AddFromLibraryDialog key={openCount} onClose={focusFromLibrary} />
      )}
    </div>
  );
};
