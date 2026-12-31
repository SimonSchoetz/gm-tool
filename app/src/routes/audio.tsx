import { createFileRoute } from '@tanstack/react-router';
import { AudioScreen } from '@/screens';
import {
  audioTrackListQueryOptions,
  playlistListQueryOptions,
} from '@/data-access-layer';

export const Route = createFileRoute('/audio')({
  component: AudioScreen,
  loader: async ({ context }) => {
    await Promise.all([
      context.queryClient.query({
        ...audioTrackListQueryOptions(),
        staleTime: 'static',
      }),
      context.queryClient.query({
        ...playlistListQueryOptions(),
        staleTime: 'static',
      }),
    ]);
  },
});
