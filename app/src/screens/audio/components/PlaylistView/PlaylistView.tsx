import { useNavigate, useParams } from '@tanstack/react-router';
import { Trash2 as Trash2Icon } from 'lucide-react';
import { shownPlaylistName } from '@domain/playlists';
import { ClickableIcon } from '@/components/ClickableIcon/ClickableIcon';
import { usePlaylists } from '@/data-access-layer';
import { useDeleteDialog } from '@/providers/DeleteDialogProvider';
import { blurOnEnter } from '@/util/blurOnEnter';
import { ScreensNameInput } from '../../../components/ScreensNameInput/ScreensNameInput';
import './PlaylistView.css';

export const PlaylistView = () => {
  const { playlistId = null } = useParams({ strict: false });
  const { playlists, updatePlaylist, deletePlaylist } = usePlaylists();
  const { openDeleteDialog } = useDeleteDialog();
  const navigate = useNavigate();
  const playlist = playlists.find(({ id }) => id === playlistId) ?? null;

  // A playlist just deleted is gone from the list before the route has changed.
  if (playlist === null) return;

  const name = shownPlaylistName(playlist.name);
  const emptyNamePlaceholder = shownPlaylistName(null);
  const trashIcon = <Trash2Icon />;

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
      message: 'Its tracks stay under All tracks.',
      onDeletionConfirm: () => {
        void deleteAndLeave();
      },
    });
  };

  return (
    <div className='playlist-view'>
      <div className='playlist-view-header'>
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
    </div>
  );
};
