import { Link, useParams } from '@tanstack/react-router';
import { shownPlaylistName } from '@domain/playlists';
import { usePlaylists } from '@/data-access-layer';

export const PlaylistCrumb = () => {
  const params = useParams({ strict: false });
  const playlistId = params.playlistId ?? '';
  const { playlists } = usePlaylists();
  const playlist = playlists.find(({ id }) => id === playlistId) ?? null;
  const linkParams = { playlistId };
  const name = playlist && shownPlaylistName(playlist.name);

  return (
    <Link to='/audio/playlists/$playlistId' params={linkParams}>
      {name ?? '…'}
    </Link>
  );
};
