import { usePlaylists } from '@/data-access-layer';
import { useAudioPlayer } from '@/providers/AudioPlayerProvider';

export const useBarPlaylist = () => {
  const { playlists } = usePlaylists();
  const { playlistId } = useAudioPlayer();
  return playlists.find(({ id }) => id === playlistId) ?? null;
};
