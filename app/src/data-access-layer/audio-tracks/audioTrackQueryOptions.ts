import { queryOptions } from '@tanstack/react-query';
import * as service from '@services/audioTrackService';
import { audioTrackKeys } from './audioTrackKeys';

export const audioTrackListQueryOptions = () =>
  queryOptions({
    queryKey: audioTrackKeys.list(),
    queryFn: service.getAudioTracks,
    throwOnError: true,
  });
