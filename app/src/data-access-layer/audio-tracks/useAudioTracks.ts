import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type { AudioTrack, UpdateAudioTrackInput } from '@db/audio-track';
import * as service from '@services/audioTrackService';
import { useAutosaveQueue } from '../useAutosaveQueue';
import { mergeUpdate } from '../mergeUpdate';
import { audioTrackKeys } from './audioTrackKeys';
import { audioTrackListQueryOptions } from './audioTrackQueryOptions';

type UseAudioTracksReturn = {
  tracks: AudioTrack[];
  loading: boolean;
  updateTrack: (id: string, data: UpdateAudioTrackInput) => void;
  // Resolves once the list no longer holds the track.
  deleteTrack: (id: string) => Promise<void>;
};

export const useAudioTracks = (): UseAudioTracksReturn => {
  const queryClient = useQueryClient();
  const { data: tracks = [], isPending: loading } = useQuery(
    audioTrackListQueryOptions(),
  );

  // The list is invalidated once a save has finished, failed or not, so the cache returns to what is stored.
  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: UpdateAudioTrackInput }) =>
      service.updateAudioTrack(id, data),
    onSettled: () => {
      void queryClient.invalidateQueries({ queryKey: audioTrackKeys.list() });
    },
  });

  // The id is the mutation's variable, since it is unknown when the hook is built. Returning the invalidation makes the mutation resolve after the list has been read again.
  const deleteMutation = useMutation({
    mutationFn: (id: string) => service.deleteAudioTrack(id),
    onSettled: () =>
      queryClient.invalidateQueries({ queryKey: audioTrackKeys.list() }),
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

  return { tracks, loading, updateTrack, deleteTrack };
};
