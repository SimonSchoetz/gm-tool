import { queryOptions } from '@tanstack/react-query';
import * as service from '@services/playlistService';
import { playlistKeys } from './playlistKeys';

export const playlistListQueryOptions = () =>
  queryOptions({
    queryKey: playlistKeys.list(),
    queryFn: service.getPlaylists,
    throwOnError: true,
  });
