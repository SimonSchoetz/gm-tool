import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { buildAudioTrack } from '@/__tests__/support/buildAudioTrack';
import { buildPlaylist } from '@/__tests__/support/buildPlaylist';
import type * as audioTrackService from '@services/audioTrackService';
import type * as playlistService from '@services/playlistService';
import { queryClient, TanstackQueryClientProvider } from '@/data-access-layer';
import { AddFromLibraryDialog } from '../AddFromLibraryDialog';

const getAudioTracks = vi.hoisted(() =>
  vi.fn<typeof audioTrackService.getAudioTracks>(),
);
const getPlaylists = vi.hoisted(() =>
  vi.fn<typeof playlistService.getPlaylists>(),
);
const addTracksToPlaylist = vi.hoisted(() =>
  vi.fn<typeof playlistService.addTracksToPlaylist>(),
);

vi.mock('@services/audioTrackService', () => ({ getAudioTracks }));
vi.mock('@services/playlistService', () => ({
  getPlaylists,
  addTracksToPlaylist,
}));

vi.mock('@tanstack/react-router', () => ({
  useParams: () => ({ playlistId: 'calm' }),
}));

describe('AddFromLibraryDialog', () => {
  beforeEach(() => {
    queryClient.clear();
    addTracksToPlaylist.mockReset().mockResolvedValue();
    getAudioTracks.mockResolvedValue([
      buildAudioTrack({ id: 'a', name: 'Alpha' }),
      buildAudioTrack({ id: 'b', name: 'Beta' }),
      buildAudioTrack({ id: 'c', name: 'Gamma' }),
    ]);
    getPlaylists.mockResolvedValue([
      buildPlaylist({ id: 'calm', trackIds: ['a'] }),
    ]);
  });

  it('adds the ticked tracks in the order they were ticked, and lets no track already in the playlist be ticked', async () => {
    const user = userEvent.setup();
    render(<AddFromLibraryDialog onClose={vi.fn()} />, {
      wrapper: TanstackQueryClientProvider,
    });
    const member = await screen.findByRole('checkbox', { name: /Alpha/ });

    await user.click(screen.getByRole('checkbox', { name: /Gamma/ }));
    await user.click(screen.getByRole('checkbox', { name: /Beta/ }));

    expect(member).toBeChecked();
    expect(member).toBeDisabled();
    await user.click(screen.getByRole('button', { name: 'Add 2 tracks' }));
    expect(addTracksToPlaylist).toHaveBeenCalledExactlyOnceWith('calm', [
      'c',
      'b',
    ]);
  });
});
