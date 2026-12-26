import { createFileRoute } from '@tanstack/react-router';
import { AudioScreen } from '@/screens';
import { audioTrackListQueryOptions } from '@/data-access-layer';

export const Route = createFileRoute('/audio')({
  component: AudioScreen,
  loader: ({ context }) =>
    context.queryClient.query({
      ...audioTrackListQueryOptions(),
      staleTime: 'static',
    }),
});
