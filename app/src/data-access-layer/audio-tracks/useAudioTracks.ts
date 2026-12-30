import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type { AudioTrack, UpdateAudioTrackInput } from '@db/audio-track';
import * as service from '@services/audioTrackService';
import { useAutosaveQueue } from '../useAutosaveQueue';
import { mergeUpdate } from '../mergeUpdate';
import { playlistListQueryOptions } from '../playlists';
import { audioTrackKeys } from './audioTrackKeys';
import { audioTrackListQueryOptions } from './audioTrackQueryOptions';

type UseAudioTracksReturn = {
  tracks: AudioTrack[];
  isLoaded: boolean;
  updateTrack: (id: string, data: UpdateAudioTrackInput) => void;
  deleteTrack: (id: string) => Promise<void>;
};

export const useAudioTracks = (): UseAudioTracksReturn => {
  const queryClient = useQueryClient();
  const { data: tracks = [], isSuccess: isLoaded } = useQuery(
    audioTrackListQueryOptions(),
  );

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: UpdateAudioTrackInput }) =>
      service.updateAudioTrack(id, data),
    onSettled: () => {
      void queryClient.invalidateQueries({ queryKey: audioTrackKeys.list() });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => service.deleteAudioTrack(id),
    // The deleted track also left every playlist that held it.
    onSettled: () =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: audioTrackKeys.list() }),
        queryClient.invalidateQueries({
          queryKey: playlistListQueryOptions().queryKey,
        }),
      ]),
  });

  const saveQueue = useAutosaveQueue<UpdateAudioTrackInput>(
    (_pending, patch) => patch,
    (id, data) => {
      updateMutation.mutate({ id, data });
    },
  );

  const updateTrack = (id: string, data: UpdateAudioTrackInput): void => {
    queryClient.setQueryData<AudioTrack[]>(audioTrackKeys.list(), (old) =>
      old?.map((track) => (track.id === id ? mergeUpdate(track, data) : track)),
    );
    saveQueue.schedule(id, data);
  };

  const deleteTrack = async (id: string): Promise<void> => {
    await deleteMutation.mutateAsync(id);
  };

  return { tracks, isLoaded, updateTrack, deleteTrack };
};
