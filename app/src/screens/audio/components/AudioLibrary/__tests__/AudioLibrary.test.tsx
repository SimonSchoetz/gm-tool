import { act, fireEvent, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type * as settingsDb from '@db/_settings';
import type { AudioTrack } from '@db/audio-track';
import { buildAudioTrack } from '@/__tests__/support/buildAudioTrack';
import { renderWithAudioPlayer } from '@/__tests__/support/renderWithAudioPlayer';
import { stubMediaElement } from '@/__tests__/support/stubMediaElement';
import { stubScrollIntoView } from '@/__tests__/support/stubScrollIntoView';
import { buildPlaylist } from '@/__tests__/support/buildPlaylist';
import type * as service from '@services/audioTrackService';
import type * as playlistService from '@services/playlistService';
import { queryClient } from '@/data-access-layer';
import { DeleteDialogProvider } from '@/providers/DeleteDialogProvider';
import { AudioLibrary } from '../AudioLibrary';

const getAudioTracks = vi.hoisted(() => vi.fn<typeof service.getAudioTracks>());
const updateAudioTrack = vi.hoisted(() =>
  vi.fn<typeof service.updateAudioTrack>(),
);
const deleteAudioTrack = vi.hoisted(() =>
  vi.fn<typeof service.deleteAudioTrack>(),
);
const pickAudioFiles = vi.hoisted(() => vi.fn<typeof service.pickAudioFiles>());
const addAudioTracks = vi.hoisted(() => vi.fn<typeof service.addAudioTracks>());
const getAudioTrackUrl = vi.hoisted(() =>
  vi.fn<typeof service.getAudioTrackUrl>(),
);

const getSetting = vi.hoisted(() => vi.fn<typeof settingsDb.getSetting>());
const updateSetting = vi.hoisted(() =>
  vi.fn<typeof settingsDb.updateSetting>(),
);

const getPlaylists = vi.hoisted(() =>
  vi.fn<typeof playlistService.getPlaylists>(),
);

vi.mock('@db/_settings', () => ({ getSetting, updateSetting }));
vi.mock('@services/playlistService', () => ({ getPlaylists }));
vi.mock('@tanstack/react-router', () => ({ useParams: () => ({}) }));
vi.mock('@services/audioTrackService', () => ({
  getAudioTracks,
  updateAudioTrack,
  deleteAudioTrack,
  pickAudioFiles,
  addAudioTracks,
  getAudioTrackUrl,
}));

const scrollIntoView = vi.fn();

let stored: AudioTrack[] = [];

const nameFields = () =>
  screen
    .getAllByRole('textbox', { name: 'Track name' })
    .map((field) => (field as HTMLInputElement).value);

const renderScreen = async () => {
  renderWithAudioPlayer(
    <DeleteDialogProvider>
      <AudioLibrary />
    </DeleteDialogProvider>,
  );
  await screen.findAllByRole('textbox', { name: 'Track name' });
};

describe('AudioLibrary', () => {
  beforeEach(() => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    scrollIntoView.mockReset();
    stubScrollIntoView(scrollIntoView);
    queryClient.clear();
    stubMediaElement();
    getAudioTrackUrl.mockImplementation((id) =>
      Promise.resolve(`asset://${id}`),
    );
    getSetting.mockResolvedValue(null);
    updateSetting.mockReset().mockResolvedValue();
    stored = [
      buildAudioTrack({ id: 'a', name: 'Alpha' }),
      buildAudioTrack({ id: 'b', name: 'Beta' }),
      buildAudioTrack({ id: 'c', name: 'Gamma' }),
    ];
    getAudioTracks.mockImplementation(() => Promise.resolve(stored));
    getPlaylists.mockResolvedValue([
      buildPlaylist({ id: 'calm', name: 'Exploration', trackIds: ['b'] }),
      buildPlaylist({ id: 'war', name: 'Combat', trackIds: ['a'] }),
    ]);
    updateAudioTrack.mockImplementation((id, data) => {
      stored = stored.map((track) =>
        track.id === id ? { ...track, ...data } : track,
      );
      return Promise.resolve();
    });
    deleteAudioTrack.mockReset().mockImplementation((id) => {
      stored = stored.filter((track) => track.id !== id);
      return Promise.resolve();
    });
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('scrolls the row that holds the focus into view when Tab leaves a renamed field, and scrolls nothing when a click leaves it', async () => {
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
    await renderScreen();

    await user.clear(screen.getAllByRole('textbox', { name: 'Track name' })[0]);
    await user.keyboard('Zz');
    await user.click(screen.getByPlaceholderText('Search tracks'));
    await act(() => vi.runOnlyPendingTimersAsync());

    expect(scrollIntoView).not.toHaveBeenCalled();

    await user.click(screen.getByDisplayValue('Zz'));
    await user.keyboard('x');
    await user.tab();
    await act(() => vi.runOnlyPendingTimersAsync());

    expect(scrollIntoView).toHaveBeenCalledOnce();
    expect(scrollIntoView.mock.contexts[0]).toBe(
      screen.getByRole('button', { name: 'Playlists of Zzx' }),
    );
  });

  it('keeps a renamed row in its place while its field has focus and moves it to its place in the sort when focus leaves', async () => {
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
    await renderScreen();

    await user.clear(screen.getAllByRole('textbox', { name: 'Track name' })[0]);
    await user.keyboard('Zz');
    await act(() => vi.runOnlyPendingTimersAsync());

    expect(nameFields()).toEqual(['Zz', 'Beta', 'Gamma']);

    await user.tab();
    await act(() => vi.runOnlyPendingTimersAsync());

    expect(nameFields()).toEqual(['Beta', 'Gamma', 'Zz']);
    expect(updateAudioTrack).toHaveBeenLastCalledWith('a', { name: 'Zz' });
  });

  it('shows only the tracks containing the typed text, keeps a renamed row shown under the search until focus leaves, and says so when nothing matches', async () => {
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
    await renderScreen();

    await user.type(screen.getByPlaceholderText('Search tracks'), 'ETA');
    await act(() => vi.runOnlyPendingTimersAsync());

    expect(nameFields()).toEqual(['Beta']);

    await user.clear(screen.getByRole('textbox', { name: 'Track name' }));
    await user.keyboard('Other');
    await act(() => vi.runOnlyPendingTimersAsync());

    expect(nameFields()).toEqual(['Other']);

    await user.tab();
    await act(() => vi.runOnlyPendingTimersAsync());

    expect(screen.queryByRole('textbox', { name: 'Track name' })).toBeNull();
    expect(screen.getByText('No results found')).toBeInTheDocument();
  });

  it('plays the track of the pressed row, shows Pause on that row alone, and turns the button back on a second press', async () => {
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
    await renderScreen();

    await user.click(screen.getByRole('button', { name: 'Play Beta' }));

    expect(
      screen.getByRole('button', { name: 'Pause Beta' }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: 'Play Alpha' }),
    ).toBeInTheDocument();
    expect(getAudioTrackUrl).toHaveBeenCalledExactlyOnceWith('b', 'wav');

    await user.click(screen.getByRole('button', { name: 'Pause Beta' }));

    expect(
      screen.getByRole('button', { name: 'Play Beta' }),
    ).toBeInTheDocument();
  });

  it('prevents the default action of a mouse down on a play button, so the press takes no focus and re-orders nothing', async () => {
    await renderScreen();

    const notPrevented = fireEvent.mouseDown(
      screen.getByRole('button', { name: 'Play Beta' }),
    );

    expect(notPrevented).toBe(false);
  });

  it('prevents the default action of a mouse down on a trash icon, so the press takes no focus', async () => {
    await renderScreen();

    const notPrevented = fireEvent.mouseDown(
      screen.getByRole('button', { name: 'Delete Beta' }),
    );

    expect(notPrevented).toBe(false);
  });

  it('names in the delete dialog the playlists that hold the track, and no other', async () => {
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
    await renderScreen();
    await act(() => vi.runOnlyPendingTimersAsync());

    await user.click(screen.getByRole('button', { name: 'Delete Beta' }));

    expect(
      screen.getByText(/removed from all playlists: Exploration\./),
    ).toBeInTheDocument();
    expect(screen.queryByText(/Combat/)).toBeNull();
  });

  it('changes nothing when the dialog is closed, and returns the focus to the trash icon clicked', async () => {
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
    await renderScreen();
    const trash = screen.getByRole('button', { name: 'Delete Beta' });

    await user.click(trash);
    expect(screen.getByRole('button', { name: 'CONFIRM' })).toBeInTheDocument();
    await user.keyboard('{Escape}');
    await act(() => vi.runOnlyPendingTimersAsync());

    expect(trash).toHaveFocus();
    expect(deleteAudioTrack).not.toHaveBeenCalled();
    expect(nameFields()).toEqual(['Alpha', 'Beta', 'Gamma']);
  });

  it('removes a confirmed track from the list and puts the focus on the next row\'s trash icon, else the previous one\'s, else "Add tracks"', async () => {
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
    await renderScreen();

    await user.click(screen.getByRole('button', { name: 'Delete Beta' }));
    await user.click(screen.getByRole('button', { name: 'CONFIRM' }));
    await waitFor(() => {
      expect(
        screen.getByRole('button', { name: 'Delete Gamma' }),
      ).toHaveFocus();
    });
    expect(nameFields()).toEqual(['Alpha', 'Gamma']);
    expect(deleteAudioTrack).toHaveBeenLastCalledWith('b');

    await user.click(screen.getByRole('button', { name: 'Delete Gamma' }));
    await user.click(screen.getByRole('button', { name: 'CONFIRM' }));
    await waitFor(() => {
      expect(
        screen.getByRole('button', { name: 'Delete Alpha' }),
      ).toHaveFocus();
    });

    await user.click(screen.getByRole('button', { name: 'Delete Alpha' }));
    await user.click(screen.getByRole('button', { name: 'CONFIRM' }));
    await waitFor(() => {
      expect(screen.getByRole('button', { name: 'Add tracks' })).toHaveFocus();
    });
    expect(screen.getByText('No tracks yet.')).toBeInTheDocument();
  });
});
