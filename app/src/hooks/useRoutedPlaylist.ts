import { useParams } from '@tanstack/react-router';
import { usePlaylists } from '@/data-access-layer';

export const useRoutedPlaylist = () => {
  const { playlistId = null } = useParams({ strict: false });
  const { playlists } = usePlaylists();
  return playlists.find(({ id }) => id === playlistId) ?? null;
};
