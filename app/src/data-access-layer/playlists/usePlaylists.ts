import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type { UpdatePlaylistInput } from '@db/playlist';
import { getResumeColumns, type PlaylistPlace } from '@domain/playlists';
import * as service from '@services/playlistService';
import type { PlaylistWithTracks } from '@services/playlistService';
import { mergeUpdate } from '../mergeUpdate';
import { useAutosaveQueue } from '../useAutosaveQueue';
import { playlistKeys } from './playlistKeys';
import { playlistListQueryOptions } from './playlistQueryOptions';

type PlaylistEdit = Pick<UpdatePlaylistInput, 'name' | 'color'>;

type PlaylistSettingsEdit = Pick<
  UpdatePlaylistInput,
  'starts_with' | 'comes_in' | 'between_tracks' | 'shuffle' | 'repeat_mode'
>;

type UsePlaylistsReturn = {
  playlists: PlaylistWithTracks[];
  isLoaded: boolean;
  updateSettings: (id: string, data: PlaylistSettingsEdit) => void;
  savePlace: (id: string, place: PlaylistPlace | null) => void;
  createPlaylist: () => Promise<string>;
  updateNameAndColor: (id: string, data: PlaylistEdit) => void;
  reorderPlaylists: (orderedIds: string[]) => void;
  deletePlaylist: (id: string) => Promise<void>;
  addTracks: (playlistId: string, trackIds: string[]) => Promise<void>;
  removeTrack: (playlistId: string, trackId: string) => Promise<void>;
  reorderTracks: (playlistId: string, orderedTrackIds: string[]) => void;
};

export const usePlaylists = (): UsePlaylistsReturn => {
  const queryClient = useQueryClient();
  const { data, isSuccess } = useQuery(playlistListQueryOptions());
  const playlists = data ?? [];

  const invalidateList = () =>
    queryClient.invalidateQueries({ queryKey: playlistKeys.list() });

  const createMutation = useMutation({
    mutationFn: () => service.createPlaylist(),
    onSuccess: () => invalidateList(),
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: PlaylistEdit }) =>
      service.updatePlaylist(id, data),
    onSettled: () => {
      void invalidateList();
    },
  });

  const settingsMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: PlaylistSettingsEdit }) =>
      service.updatePlaylist(id, data),
    onSettled: () => invalidateList(),
  });

  const placeMutation = useMutation({
    mutationFn: ({
      id,
      place,
    }: {
      id: string;
      place: PlaylistPlace | null;
      wasRefetching: boolean;
    }) => service.savePlaylistPlace(id, place),
    onSettled: (_result, error, { wasRefetching }) => {
      if (wasRefetching || error !== null) void invalidateList();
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

  const addTracksMutation = useMutation({
    mutationFn: ({
      playlistId,
      trackIds,
    }: {
      playlistId: string;
      trackIds: string[];
    }) => service.addTracksToPlaylist(playlistId, trackIds),
    onSettled: () => invalidateList(),
  });

  const removeTrackMutation = useMutation({
    mutationFn: ({
      playlistId,
      trackId,
    }: {
      playlistId: string;
      trackId: string;
    }) => service.removeTrackFromPlaylist(playlistId, trackId),
    onSettled: () => invalidateList(),
  });

  const reorderTracksMutation = useMutation({
    mutationFn: ({
      playlistId,
      orderedTrackIds,
    }: {
      playlistId: string;
      orderedTrackIds: string[];
    }) => service.reorderPlaylistTracks(playlistId, orderedTrackIds),
    onError: () => {
      void invalidateList();
    },
  });

  const saveQueue = useAutosaveQueue<PlaylistEdit>(mergeUpdate, (id, data) => {
    updateMutation.mutate({ id, data });
  });

  const createPlaylist = (): Promise<string> => createMutation.mutateAsync();

  const setListed = (
    id: string,
    change: (playlist: PlaylistWithTracks) => PlaylistWithTracks,
  ): void => {
    queryClient.setQueryData<PlaylistWithTracks[]>(playlistKeys.list(), (old) =>
      old?.map((playlist) =>
        playlist.id === id ? change(playlist) : playlist,
      ),
    );
  };

  const updateNameAndColor = (id: string, data: PlaylistEdit): void => {
    setListed(id, (playlist) => mergeUpdate(playlist, data));
    saveQueue.schedule(id, data);
  };

  const reorderPlaylists = (orderedIds: string[]): void => {
    queryClient.setQueryData<PlaylistWithTracks[]>(playlistKeys.list(), (old) =>
      old?.toSorted(
        (a, b) => orderedIds.indexOf(a.id) - orderedIds.indexOf(b.id),
      ),
    );
    reorderMutation.mutate(orderedIds);
  };

  const updateSettings = (id: string, data: PlaylistSettingsEdit): void => {
    setListed(id, (playlist) => mergeUpdate(playlist, data));
    settingsMutation.mutate({ id, data });
  };

  // A list read before the write would put the old place back, so it is cancelled first.
  const writePlace = async (id: string, place: PlaylistPlace | null) => {
    const queryKey = playlistKeys.list();
    const wasRefetching = queryClient.isFetching({ queryKey }) > 0;
    await queryClient.cancelQueries({ queryKey });
    setListed(id, (playlist) => ({ ...playlist, ...getResumeColumns(place) }));
    placeMutation.mutate({ id, place, wasRefetching });
  };

  const savePlace = (id: string, place: PlaylistPlace | null): void => {
    void writePlace(id, place);
  };

  const deletePlaylist = (id: string): Promise<void> =>
    deleteMutation.mutateAsync(id);

  const addTracks = (playlistId: string, trackIds: string[]): Promise<void> => {
    setListed(playlistId, (playlist) => ({
      ...playlist,
      trackIds: [
        ...playlist.trackIds,
        ...trackIds.filter((id) => !playlist.trackIds.includes(id)),
      ],
    }));
    return addTracksMutation.mutateAsync({ playlistId, trackIds });
  };

  const removeTrack = (playlistId: string, trackId: string): Promise<void> => {
    setListed(playlistId, (playlist) => ({
      ...playlist,
      trackIds: playlist.trackIds.filter((id) => id !== trackId),
    }));
    return removeTrackMutation.mutateAsync({ playlistId, trackId });
  };

  const reorderTracks = (
    playlistId: string,
    orderedTrackIds: string[],
  ): void => {
    setListed(playlistId, (playlist) => ({
      ...playlist,
      trackIds: orderedTrackIds,
    }));
    reorderTracksMutation.mutate({ playlistId, orderedTrackIds });
  };

  return {
    playlists,
    isLoaded: isSuccess,
    updateSettings,
    savePlace,
    createPlaylist,
    updateNameAndColor,
    reorderPlaylists,
    deletePlaylist,
    addTracks,
    removeTrack,
    reorderTracks,
  };
};
