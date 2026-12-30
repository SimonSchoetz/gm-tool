import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type { Playlist, UpdatePlaylistInput } from '@db/playlist';
import * as service from '@services/playlistService';
import { mergeUpdate } from '../mergeUpdate';
import { useAutosaveQueue } from '../useAutosaveQueue';
import { playlistKeys } from './playlistKeys';
import { playlistListQueryOptions } from './playlistQueryOptions';

type PlaylistEdit = Pick<UpdatePlaylistInput, 'name' | 'color'>;

type UsePlaylistsReturn = {
  playlists: Playlist[];
  createPlaylist: () => Promise<string>;
  updatePlaylist: (id: string, data: PlaylistEdit) => void;
  reorderPlaylists: (orderedIds: string[]) => void;
  deletePlaylist: (id: string) => Promise<void>;
};

export const usePlaylists = (): UsePlaylistsReturn => {
  const queryClient = useQueryClient();
  const { data: playlists = [] } = useQuery(playlistListQueryOptions());

  const invalidateList = () =>
    queryClient.invalidateQueries({ queryKey: playlistKeys.list() });

  const createMutation = useMutation({
    mutationFn: () => service.createPlaylist(),
    // Returned, so the create resolves only once the list holds the new playlist: its route's loader reads the cached list and redirects away from an id that is not in it.
    onSuccess: () => invalidateList(),
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: PlaylistEdit }) =>
      service.updatePlaylist(id, data),
    onSettled: () => {
      void invalidateList();
    },
  });

  const reorderMutation = useMutation({
    mutationFn: (orderedIds: string[]) => service.reorderPlaylists(orderedIds),
    onError: () => {
      void invalidateList();
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => service.deletePlaylist(id),
    onSettled: () => invalidateList(),
  });

  const saveQueue = useAutosaveQueue<PlaylistEdit>(mergeUpdate, (id, data) => {
    updateMutation.mutate({ id, data });
  });

  const createPlaylist = (): Promise<string> => createMutation.mutateAsync();

  const updatePlaylist = (id: string, data: PlaylistEdit): void => {
    queryClient.setQueryData<Playlist[]>(playlistKeys.list(), (old) =>
      old?.map((playlist) =>
        playlist.id === id ? mergeUpdate(playlist, data) : playlist,
      ),
    );
    saveQueue.schedule(id, data);
  };

  // The cache takes the order before the write, so the rows do not snap back while it runs.
  const reorderPlaylists = (orderedIds: string[]): void => {
    queryClient.setQueryData<Playlist[]>(playlistKeys.list(), (old) =>
      old?.toSorted(
        (a, b) => orderedIds.indexOf(a.id) - orderedIds.indexOf(b.id),
      ),
    );
    reorderMutation.mutate(orderedIds);
  };

  const deletePlaylist = (id: string): Promise<void> =>
    deleteMutation.mutateAsync(id);

  return {
    playlists,
    createPlaylist,
    updatePlaylist,
    reorderPlaylists,
    deletePlaylist,
  };
};
