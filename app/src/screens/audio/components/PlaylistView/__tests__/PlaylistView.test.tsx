import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { buildAudioTrack } from '@/__tests__/support/buildAudioTrack';
import { buildPlaylist } from '@/__tests__/support/buildPlaylist';
import { stubMediaElement } from '@/__tests__/support/stubMediaElement';
import type * as settingsDb from '@db/_settings';
import type * as audioTrackService from '@services/audioTrackService';
import type * as playlistService from '@services/playlistService';
import { queryClient, TanstackQueryClientProvider } from '@/data-access-layer';
import { AudioPlayerProvider } from '@/providers/AudioPlayerProvider';
import { DeleteDialogProvider } from '@/providers/DeleteDialogProvider';
import { PlaylistView } from '../PlaylistView';

const getAudioTracks = vi.hoisted(() =>
  vi.fn<typeof audioTrackService.getAudioTracks>(),
);
const getPlaylists = vi.hoisted(() =>
  vi.fn<typeof playlistService.getPlaylists>(),
);
const removeTrackFromPlaylist = vi.hoisted(() =>
  vi.fn<typeof playlistService.removeTrackFromPlaylist>(),
);
const getSetting = vi.hoisted(() => vi.fn<typeof settingsDb.getSetting>());

vi.mock('@db/_settings', () => ({ getSetting, updateSetting: vi.fn() }));
vi.mock('@services/audioTrackService', () => ({ getAudioTracks }));
vi.mock('@services/playlistService', () => ({
  getPlaylists,
  removeTrackFromPlaylist,
}));
vi.mock('@tanstack/react-router', () => ({
  useParams: () => ({ playlistId: 'calm' }),
  useNavigate: () => vi.fn(),
  useRouterState: () => false,
}));

describe('PlaylistView', () => {
  beforeEach(() => {
    queryClient.clear();
    stubMediaElement();
    getSetting.mockResolvedValue(null);
    let trackIds = ['a', 'b'];
    getAudioTracks.mockResolvedValue([
      buildAudioTrack({ id: 'a', name: 'Alpha' }),
      buildAudioTrack({ id: 'b', name: 'Beta' }),
    ]);
    getPlaylists.mockImplementation(() =>
      Promise.resolve([buildPlaylist({ id: 'calm', trackIds })]),
    );
    removeTrackFromPlaylist.mockReset().mockImplementation((_id, trackId) => {
      trackIds = trackIds.filter((id) => id !== trackId);
      return Promise.resolve();
    });
  });

  it('removes a confirmed track from this playlist and puts the focus on the next ✕, else on "From library"', async () => {
    const user = userEvent.setup();
    render(
      <AudioPlayerProvider>
        <DeleteDialogProvider>
          <PlaylistView />
        </DeleteDialogProvider>
      </AudioPlayerProvider>,
      { wrapper: TanstackQueryClientProvider },
    );

    await user.click(
      await screen.findByRole('button', {
        name: 'Remove Alpha from Exploration',
      }),
    );
    await user.click(screen.getByRole('button', { name: 'CONFIRM' }));

    await waitFor(() => {
      expect(
        screen.getByRole('button', { name: 'Remove Beta from Exploration' }),
      ).toHaveFocus();
    });
    expect(removeTrackFromPlaylist).toHaveBeenCalledExactlyOnceWith(
      'calm',
      'a',
    );

    await user.click(
      screen.getByRole('button', { name: 'Remove Beta from Exploration' }),
    );
    await user.click(screen.getByRole('button', { name: 'CONFIRM' }));

    await waitFor(() => {
      expect(
        screen.getByRole('button', { name: 'From library' }),
      ).toHaveFocus();
    });
  });
});
