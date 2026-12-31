import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { buildPlaylist } from '@/__tests__/support/buildPlaylist';
import type * as service from '@services/playlistService';
import {
  playlistListQueryOptions,
  queryClient,
  TanstackQueryClientProvider,
} from '@/data-access-layer';
import { TrackPlaylistsButton } from '../TrackPlaylistsButton';

const getPlaylists = vi.hoisted(() => vi.fn<typeof service.getPlaylists>());
const addTracksToPlaylist = vi.hoisted(() =>
  vi.fn<typeof service.addTracksToPlaylist>(),
);
const removeTrackFromPlaylist = vi.hoisted(() =>
  vi.fn<typeof service.removeTrackFromPlaylist>(),
);

vi.mock('@services/playlistService', () => ({
  getPlaylists,
  addTracksToPlaylist,
  removeTrackFromPlaylist,
}));

describe('TrackPlaylistsButton', () => {
  beforeEach(() => {
    queryClient.clear();
    addTracksToPlaylist.mockReset().mockResolvedValue();
    removeTrackFromPlaylist.mockReset().mockResolvedValue();
    getPlaylists.mockResolvedValue([
      buildPlaylist({ id: 'calm', name: 'Exploration', trackIds: ['a'] }),
      buildPlaylist({ id: 'war', name: 'Combat' }),
    ]);
  });

  it('adds the track on a tick and removes it on an untick, the popup staying open', async () => {
    const user = userEvent.setup();
    render(
      <TrackPlaylistsButton
        trackId='a'
        trackName='Alpha'
        isRowLoaded={false}
      />,
      {
        wrapper: TanstackQueryClientProvider,
      },
    );
    await user.click(
      screen.getByRole('button', { name: 'Playlists of Alpha' }),
    );
    const combat = await screen.findByRole('checkbox', { name: 'Combat' });
    await waitFor(() => {
      expect(
        screen.getByRole('checkbox', { name: 'Exploration' }),
      ).toBeChecked();
    });

    await user.click(combat);
    await user.click(screen.getByRole('checkbox', { name: 'Exploration' }));

    expect(addTracksToPlaylist).toHaveBeenCalledExactlyOnceWith('war', ['a']);
    expect(removeTrackFromPlaylist).toHaveBeenCalledExactlyOnceWith(
      'calm',
      'a',
    );
    expect(
      screen.getByRole('checkbox', { name: 'Combat' }),
    ).toBeInTheDocument();
  });

  it('prevents the default action of a mouse down on its icon, so the press takes no focus from a name field', () => {
    render(
      <TrackPlaylistsButton
        trackId='a'
        trackName='Alpha'
        isRowLoaded={false}
      />,
      { wrapper: TanstackQueryClientProvider },
    );

    const notPrevented = fireEvent.mouseDown(
      screen.getByRole('button', { name: 'Playlists of Alpha' }),
    );

    expect(notPrevented).toBe(false);
  });

  it('takes the focus into its popup and returns it on Escape', async () => {
    const user = userEvent.setup();
    render(
      <TrackPlaylistsButton
        trackId='a'
        trackName='Alpha'
        isRowLoaded={false}
      />,
      { wrapper: TanstackQueryClientProvider },
    );
    await queryClient.query(playlistListQueryOptions());
    const opener = screen.getByRole('button', { name: 'Playlists of Alpha' });

    await user.click(opener);
    await waitFor(() => {
      expect(
        screen.getByRole('checkbox', { name: 'Exploration' }),
      ).toHaveFocus();
    });
    await user.keyboard('{Escape}');

    expect(screen.queryByRole('checkbox')).toBeNull();
    expect(opener).toHaveFocus();
  });
});
