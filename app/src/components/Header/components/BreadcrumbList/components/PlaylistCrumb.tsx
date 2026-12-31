import { Link, useParams } from '@tanstack/react-router';
import { shownPlaylistName } from '@domain/playlists';
import { useRoutedPlaylist } from '@/hooks/useRoutedPlaylist';

export const PlaylistCrumb = () => {
  const params = useParams({ strict: false });
  const playlistId = params.playlistId ?? '';
  const playlist = useRoutedPlaylist();
  const linkParams = { playlistId };
  const name = playlist && shownPlaylistName(playlist.name);

  return (
    <Link to='/audio/playlists/$playlistId' params={linkParams}>
      {name ?? '…'}
    </Link>
  );
};
