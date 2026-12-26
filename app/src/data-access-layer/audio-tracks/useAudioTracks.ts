import { useQuery } from '@tanstack/react-query';
import type { AudioTrack } from '@db/audio-track';
import { audioTrackListQueryOptions } from './audioTrackQueryOptions';

type UseAudioTracksReturn = {
  tracks: AudioTrack[];
  loading: boolean;
};

export const useAudioTracks = (): UseAudioTracksReturn => {
  const { data: tracks = [], isPending: loading } = useQuery(
    audioTrackListQueryOptions(),
  );

  return { tracks, loading };
};
