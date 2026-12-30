import {
  skipToken,
  useIsMutating,
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query';
import type { AudioTrackAddFailure } from '@domain';
import * as service from '@services/audioTrackService';
import { playlistListQueryOptions } from '../playlists';
import { audioTrackKeys } from './audioTrackKeys';

type AddStatus = {
  progress: { current: number; total: number } | null;
  failures: AudioTrackAddFailure[];
  pickedTotal: number;
};

const IDLE_STATUS: AddStatus = { progress: null, failures: [], pickedTotal: 0 };

type UseAddAudioTracksReturn = AddStatus & {
  isAdding: boolean;
  addTracks: () => boolean;
  dismissFailures: () => void;
};

// With a playlist, the added files also go into it; the progress and the notice are one status for every caller.
export const useAddAudioTracks = (
  playlistId: string | null,
): UseAddAudioTracksReturn => {
  const queryClient = useQueryClient();

  // `skipToken` never fetches it, so the incoming-sync invalidation of every query cannot reset it, and `gcTime: Infinity` keeps it while no screen shows it.
  const { data: status = IDLE_STATUS } = useQuery<AddStatus>({
    queryKey: audioTrackKeys.addStatus(),
    queryFn: skipToken,
    staleTime: Infinity,
    gcTime: Infinity,
    throwOnError: true,
  });

  const updateStatus = (change: (previous: AddStatus) => AddStatus): void => {
    queryClient.setQueryData<AddStatus>(
      audioTrackKeys.addStatus(),
      (previous) => change(previous ?? IDLE_STATUS),
    );
  };

  const addMutation = useMutation({
    mutationKey: audioTrackKeys.add(),
    mutationFn: async (): Promise<void> => {
      const paths = await service.pickAudioFiles();
      if (paths === null || paths.length === 0) {
        return;
      }
      updateStatus(() => ({
        progress: { current: 0, total: paths.length },
        failures: [],
        pickedTotal: paths.length,
      }));
      const failures = await service.addAudioTracks(paths, {
        playlistId,
        onFileStart: (current, total) => {
          updateStatus((previous) => ({
            ...previous,
            progress: { current, total },
          }));
        },
        onTrackSaved: () => {
          void queryClient.invalidateQueries({
            queryKey: audioTrackKeys.list(),
          });
          if (playlistId !== null) {
            void queryClient.invalidateQueries({
              queryKey: playlistListQueryOptions().queryKey,
            });
          }
        },
      });
      updateStatus((previous) => ({ ...previous, progress: null, failures }));
    },
  });

  const isAdding = useIsMutating({ mutationKey: audioTrackKeys.add() }) > 0;

  const addTracks = (): boolean => {
    if (queryClient.isMutating({ mutationKey: audioTrackKeys.add() }) > 0) {
      return false;
    }
    addMutation.mutate();
    return true;
  };

  const dismissFailures = (): void => {
    updateStatus((previous) => ({ ...previous, failures: [] }));
  };

  return { ...status, isAdding, addTracks, dismissFailures };
};
