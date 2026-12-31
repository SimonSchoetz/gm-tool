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
import { PlaylistButton } from '../PlaylistButton';

const getPlaylists = vi.hoisted(() =>
  vi.fn<typeof playlistService.getPlaylists>(),
);
const getAudioTracks = vi.hoisted(() =>
  vi.fn<typeof audioTrackService.getAudioTracks>(),
);
const createPlaylist = vi.hoisted(() =>
  vi.fn<typeof playlistService.createPlaylist>(),
);
const getSetting = vi.hoisted(() => vi.fn<typeof settingsDb.getSetting>());

vi.mock('@db/_settings', () => ({ getSetting, updateSetting: vi.fn() }));
vi.mock('@services/audioTrackService', () => ({
  getAudioTracks,
  getAudioTrackUrl: (id: string) => Promise.resolve(`asset://${id}`),
}));
vi.mock('@services/playlistService', () => ({
  getPlaylists,
  createPlaylist,
  savePlaylistPlace: () => Promise.resolve(),
}));
vi.mock('@tanstack/react-router', () => ({
  useNavigate: () => vi.fn(),
}));

describe('PlaylistButton', () => {
  beforeEach(() => {
    queryClient.clear();
    stubMediaElement();
    getSetting.mockResolvedValue(null);
    getAudioTracks.mockResolvedValue([
      buildAudioTrack({ id: 'a', name: 'Alpha' }),
    ]);
    getPlaylists.mockResolvedValue([
      buildPlaylist({ id: 'empty', name: 'Silence' }),
      buildPlaylist({ id: 'calm', trackIds: ['a'] }),
    ]);
  });

  it('starts the picked playlist, closes the picker and names it, and takes no press on an empty one', async () => {
    const user = userEvent.setup();
    renderWithAudioPlayer(<PlaylistButton />);
    const opener = await screen.findByRole('button', { name: 'Playlists' });

    await user.click(opener);
    const row = await screen.findByRole('button', { name: /From the start/ });
    expect(
      screen.getByRole('button', { name: /No tracks yet/ }),
    ).toBeDisabled();
    await waitFor(() => {
      expect(row).toHaveFocus();
    });
    await user.click(row);

    expect(screen.queryByRole('group', { name: 'Playlists' })).toBeNull();
    expect(opener).toHaveFocus();
    expect(screen.getByRole('status')).toHaveTextContent('Playing Exploration');
    await user.click(opener);
    expect(
      screen.getByRole('button', { name: /Playing · Alpha/ }),
    ).toBeTruthy();
  });

  it('creates a playlist from the empty picker', async () => {
    getPlaylists.mockResolvedValue([]);
    createPlaylist.mockReset().mockResolvedValue('new');
    const user = userEvent.setup();
    renderWithAudioPlayer(<PlaylistButton />);

    await user.click(await screen.findByRole('button', { name: 'Playlists' }));
    await user.click(screen.getByRole('button', { name: 'New playlist' }));

    await waitFor(() => {
      expect(createPlaylist).toHaveBeenCalledOnce();
    });
  });

  it('closes the picker on Escape and returns the focus to its button', async () => {
    const user = userEvent.setup();
    renderWithAudioPlayer(<PlaylistButton />);
    const opener = await screen.findByRole('button', { name: 'Playlists' });
    await user.click(opener);
    await waitFor(() => {
      expect(
        screen.getByRole('button', { name: /From the start/ }),
      ).toHaveFocus();
    });

    await user.keyboard('{Escape}');

    expect(screen.queryByRole('group', { name: 'Playlists' })).toBeNull();
    expect(opener).toHaveFocus();
  });
});
