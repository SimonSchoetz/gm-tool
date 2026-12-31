import { createFileRoute, redirect } from '@tanstack/react-router';
import { playlistListQueryOptions } from '@/data-access-layer';

export const Route = createFileRoute('/audio/playlists/$playlistId')({
  loader: async ({ context, params }) => {
    const playlists = await context.queryClient.query({
      ...playlistListQueryOptions(),
      staleTime: 'static',
    });
    if (!playlists.some((playlist) => playlist.id === params.playlistId)) {
      // eslint-disable-next-line @typescript-eslint/only-throw-error -- TanStack Router redirects by throwing what redirect() returns
      throw redirect({ to: '/audio/tracks', replace: true });
    }
  },
});
