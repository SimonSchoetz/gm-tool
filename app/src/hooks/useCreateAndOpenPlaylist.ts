import { useNavigate } from '@tanstack/react-router';
import { usePlaylists } from '@/data-access-layer';

export const useCreateAndOpenPlaylist = (): (() => void) => {
  const { createPlaylist } = usePlaylists();
  const navigate = useNavigate();

  const createAndOpen = async () => {
    const playlistId = await createPlaylist();
    await navigate({
      to: '/audio/playlists/$playlistId',
      params: { playlistId },
      state: { focusNameInput: true },
    });
  };

  return () => {
    void createAndOpen();
  };
};
