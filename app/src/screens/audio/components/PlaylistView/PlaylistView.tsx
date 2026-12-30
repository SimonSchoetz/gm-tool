import { useRef, useState } from 'react';
import { useNavigate, useParams } from '@tanstack/react-router';
import {
  ListPlus as ListPlusIcon,
  Trash2 as Trash2Icon,
  Upload as UploadIcon,
} from 'lucide-react';
import type { AudioTrack } from '@db/audio-track';
import type { UpdatePlaylistInput } from '@db/playlist';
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
import { getFocusAfterDelete } from '../../helper/getFocusAfterDelete';
import { AudioAddButton } from '../AudioAddButton/AudioAddButton';
import { AudioAddStatus } from '../AudioAddStatus/AudioAddStatus';
import { AddFromLibraryDialog } from './components/AddFromLibraryDialog';
import { PlaylistSettings } from './components/PlaylistSettings';
import { PlaylistTracks } from './components/PlaylistTracks/PlaylistTracks';
import { getPlaylistSummary } from './helper/getPlaylistSummary';
import { getPlaylistTracks } from './helper/getPlaylistTracks';
import './PlaylistView.css';

export const PlaylistView = () => {
  const { playlistId = null } = useParams({ strict: false });
  const {
    playlists,
    updatePlaylist,
    updateSettings,
    deletePlaylist,
    removeTrack,
    reorderTracks,
  } = usePlaylists();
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
  // Counts the openings: it keys the dialog, so each one starts with no search and nothing ticked.
  const [pickCount, setPickCount] = useState(0);
  const [focusedTrackId, setFocusedTrackId] = useState<string | null>(null);
  const playlist = playlists.find(({ id }) => id === playlistId) ?? null;

  // A playlist just deleted is gone from the list before the route has changed.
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
  const firstTrack = members.at(0) ?? null;
  const firstTrackName =
    firstTrack === null ? null : shownTrackName(firstTrack.name);
  const deleteMessage = isPlayingThis
    ? 'Its tracks stay under All tracks. It is playing now, so the music stops.'
    : 'Its tracks stay under All tracks.';

  const onPlayClick = () => {
    if (isInBar) {
      toggle();
    } else {
      startPlaylist(playlist.id);
    }
  };

  const onSettingsChange = (settings: UpdatePlaylistInput) => {
    updateSettings(playlist.id, settings);
  };

  const onColorChange = (color: string) => {
    updatePlaylist(playlist.id, { color });
  };

  const onRename = (value: string) => {
    updatePlaylist(playlist.id, { name: value });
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
    setPickCount((count) => count + 1);
  };

  const onReorder = (orderedIds: string[]) => {
    reorderTracks(playlist.id, orderedIds);
  };

  const removeAndFocus = async (trackId: string) => {
    const target = getFocusAfterDelete(members, trackId);
    await removeTrack(playlist.id, trackId);
    if (target.kind === 'add') {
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
        <PlaylistSettings
          playlist={playlist}
          playlistName={name}
          firstTrackName={firstTrackName}
          onChange={onSettingsChange}
          onColorChange={onColorChange}
        />
        {members.length > 0 ? (
          <PlaylistTracks
            tracks={members}
            playlistId={playlist.id}
            marksStart={playlist.starts_with === 'first'}
            playlistName={name}
            onReorder={onReorder}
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
      {pickCount > 0 && (
        <AddFromLibraryDialog
          key={pickCount}
          playlistId={playlist.id}
          playlistName={name}
          onClose={focusFromLibrary}
        />
      )}
    </div>
  );
};
