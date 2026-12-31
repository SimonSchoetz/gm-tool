import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { buildAudioTrack } from '@/__tests__/support/buildAudioTrack';
import { buildPlaylist } from '@/__tests__/support/buildPlaylist';
import { renderWithAudioPlayer } from '@/__tests__/support/renderWithAudioPlayer';
import { stubMediaElement } from '@/__tests__/support/stubMediaElement';
import type * as settingsDb from '@db/_settings';
import type * as audioTrackService from '@services/audioTrackService';
import type * as playlistService from '@services/playlistService';
import { queryClient } from '@/data-access-layer';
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
const updatePlaylist = vi.hoisted(() =>
  vi.fn<typeof playlistService.updatePlaylist>(),
);
const getSetting = vi.hoisted(() => vi.fn<typeof settingsDb.getSetting>());

vi.mock('@db/_settings', () => ({ getSetting, updateSetting: vi.fn() }));
vi.mock('@services/audioTrackService', () => ({
  getAudioTracks,
  getAudioTrackUrl: (id: string) => Promise.resolve(`asset://${id}`),
}));
vi.mock('@services/playlistService', () => ({
  getPlaylists,
  removeTrackFromPlaylist,
  updatePlaylist,
  savePlaylistPlace: () => Promise.resolve(),
}));
vi.mock('@tanstack/react-router', () => ({
  useParams: () => ({ playlistId: 'calm' }),
  useNavigate: () => vi.fn(),
  useRouterState: () => false,
}));

const renderView = () =>
  renderWithAudioPlayer(
    <DeleteDialogProvider>
      <PlaylistView />
    </DeleteDialogProvider>,
  );

describe('PlaylistView', () => {
  beforeEach(() => {
    queryClient.clear();
    stubMediaElement();
    getSetting.mockResolvedValue(null);
    let trackIds = ['a', 'b'];
    let settings = {};
    updatePlaylist.mockReset().mockImplementation((_id, data) => {
      settings = data;
      return Promise.resolve();
    });
    getAudioTracks.mockResolvedValue([
      buildAudioTrack({ id: 'a', name: 'Alpha' }),
      buildAudioTrack({ id: 'b', name: 'Beta' }),
    ]);
    getPlaylists.mockImplementation(() =>
      Promise.resolve([buildPlaylist({ id: 'calm', trackIds, ...settings })]),
    );
    removeTrackFromPlaylist.mockReset().mockImplementation((_id, trackId) => {
      trackIds = trackIds.filter((id) => id !== trackId);
      return Promise.resolve();
    });
  });

  it('removes a confirmed track from this playlist and puts the focus on the next ✕, else on "From library"', async () => {
    const user = userEvent.setup();
    renderView();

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

  it('starts the playlist from its play button, then pauses and plays on', async () => {
    const user = userEvent.setup();
    renderView();

    await user.click(
      await screen.findByRole('button', { name: 'Play Exploration' }),
    );
    await user.click(
      await screen.findByRole('button', { name: 'Pause Exploration' }),
    );
    await user.click(screen.getByRole('button', { name: 'Play Exploration' }));

    expect(
      screen.getByRole('button', { name: 'Pause Exploration' }),
    ).toBeInTheDocument();
  });

  it('says in its delete dialog that the music stops, only while it plays', async () => {
    const user = userEvent.setup();
    renderView();

    await user.click(
      await screen.findByRole('button', { name: 'Play Exploration' }),
    );
    await user.click(
      await screen.findByRole('button', { name: 'Delete Exploration' }),
    );
    expect(screen.getByText(/so the music stops/)).toBeTruthy();
    await user.keyboard('{Escape}');

    await user.click(screen.getByRole('button', { name: 'Pause Exploration' }));
    await user.click(
      screen.getByRole('button', { name: 'Delete Exploration' }),
    );
    expect(screen.queryByText(/so the music stops/)).toBeNull();
  });

  it('opens "From library" on its search and returns the focus to that button on Escape', async () => {
    const user = userEvent.setup();
    renderView();
    const opener = await screen.findByRole('button', { name: 'From library' });

    await user.click(opener);
    await waitFor(() => {
      expect(screen.getByPlaceholderText('Search tracks')).toHaveFocus();
    });
    await user.keyboard('{Escape}');

    expect(opener).toHaveFocus();
  });

  it('saves a setting at once and says what the next start will do', async () => {
    const user = userEvent.setup();
    renderView();

    await user.click(
      await screen.findByRole('button', {
        name: /Starts where it stopped, with a cross-fade/,
      }),
    );
    await user.click(screen.getByRole('radio', { name: 'First track' }));

    expect(updatePlaylist).toHaveBeenCalledWith('calm', {
      starts_with: 'first',
    });
    expect(screen.getByText(/starts with “Alpha” and fades in/)).toBeTruthy();
  });
});
