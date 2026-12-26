import { useQueryClient } from '@tanstack/react-query';
import * as service from '@services/audioTrackService';
import { audioTrackKeys } from './audioTrackKeys';

type UseFetchAudioTrackUrlReturn = {
  fetchAudioTrackUrl: (id: string, extension: string) => Promise<string>;
};

export const useFetchAudioTrackUrl = (): UseFetchAudioTrackUrlReturn => {
  const queryClient = useQueryClient();

  // `networkMode: 'always'` because the query calls a host command, which needs no network, and the default mode would leave it pending while the webview reports offline.
  const fetchAudioTrackUrl = (id: string, extension: string): Promise<string> =>
    queryClient.query({
      queryKey: audioTrackKeys.url(id),
      queryFn: () => service.getAudioTrackUrl(id, extension),
      networkMode: 'always',
      staleTime: 'static',
    });

  return { fetchAudioTrackUrl };
};
