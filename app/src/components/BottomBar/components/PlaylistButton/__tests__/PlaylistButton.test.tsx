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
const getSetting = vi.hoisted(() => vi.fn<typeof settingsDb.getSetting>());

vi.mock('@db/_settings', () => ({ getSetting, updateSetting: vi.fn() }));
vi.mock('@services/audioTrackService', () => ({
  getAudioTracks,
  getAudioTrackUrl: (id: string) => Promise.resolve(`asset://${id}`),
}));
vi.mock('@services/playlistService', () => ({
  getPlaylists,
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
    ).toHaveProperty('disabled', true);
    await waitFor(() => {
      expect(document.activeElement).toBe(row);
    });
    await user.click(row);

    expect(screen.queryByRole('group', { name: 'Playlists' })).toBeNull();
    expect(document.activeElement).toBe(opener);
    expect(screen.getByRole('status').textContent).toBe('Playing Exploration');
    await user.click(opener);
    expect(
      screen.getByRole('button', { name: /Playing · Alpha/ }),
    ).toBeTruthy();
  });

  it('offers a new playlist when there is none', async () => {
    getPlaylists.mockResolvedValue([]);
    const user = userEvent.setup();
    renderWithAudioPlayer(<PlaylistButton />);

    await user.click(await screen.findByRole('button', { name: 'Playlists' }));

    expect(screen.getByText('No playlists yet.')).toBeTruthy();
    expect(screen.getByRole('button', { name: 'New playlist' })).toBeTruthy();
  });
});
