import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type * as settingsDb from '@db/_settings';
import type { AudioTrack } from '@db/audio-track';
import { buildAudioTrack } from '@/__tests__/support/buildAudioTrack';
import type * as service from '@services/audioTrackService';
import { queryClient, TanstackQueryClientProvider } from '@/data-access-layer';
import { AudioScreen } from '../AudioScreen';

const getAudioTracks = vi.hoisted(() => vi.fn<typeof service.getAudioTracks>());
const updateAudioTrack = vi.hoisted(() =>
  vi.fn<typeof service.updateAudioTrack>(),
);
const pickAudioFiles = vi.hoisted(() => vi.fn<typeof service.pickAudioFiles>());
const addAudioTracks = vi.hoisted(() => vi.fn<typeof service.addAudioTracks>());

const getSetting = vi.hoisted(() => vi.fn<typeof settingsDb.getSetting>());
const updateSetting = vi.hoisted(() =>
  vi.fn<typeof settingsDb.updateSetting>(),
);

vi.mock('@db/_settings', () => ({ getSetting, updateSetting }));
vi.mock('@services/audioTrackService', () => ({
  getAudioTracks,
  updateAudioTrack,
  pickAudioFiles,
  addAudioTracks,
}));

// What the mocked database holds: a save writes it, a reload reads it.
let stored: AudioTrack[] = [];

const nameFields = () =>
  screen
    .getAllByRole('textbox', { name: 'Track name' })
    .map((field) => (field as HTMLInputElement).value);

const renderScreen = async () => {
  render(<AudioScreen />, { wrapper: TanstackQueryClientProvider });
  await screen.findAllByRole('textbox', { name: 'Track name' });
};

describe('AudioScreen', () => {
  beforeEach(() => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    queryClient.clear();
    getSetting.mockResolvedValue(null);
    updateSetting.mockReset().mockResolvedValue();
    stored = [
      buildAudioTrack({ id: 'a', name: 'Alpha' }),
      buildAudioTrack({ id: 'b', name: 'Beta' }),
      buildAudioTrack({ id: 'c', name: 'Gamma' }),
    ];
    getAudioTracks.mockImplementation(() => Promise.resolve(stored));
    updateAudioTrack.mockImplementation((id, data) => {
      stored = stored.map((track) =>
        track.id === id ? { ...track, ...data } : track,
      );
      return Promise.resolve();
    });
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('keeps a renamed row in its place while its field has focus and moves it to its alphabetical place when focus leaves', async () => {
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
});
