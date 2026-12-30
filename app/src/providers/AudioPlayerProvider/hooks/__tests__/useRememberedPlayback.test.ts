import { act, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type * as settingsDb from '@db/_settings';
import type * as service from '@services/playlistService';
import { buildPlaylist } from '@/__tests__/support/buildPlaylist';
import { stubMediaElement } from '@/__tests__/support/stubMediaElement';
import { queryClient, TanstackQueryClientProvider } from '@/data-access-layer';
import { createAudioPlayer } from '../../helper/createAudioPlayer';
import { fakeFadeClock } from '../../helper/__tests__/support/fakeFadeClock';
import { useRememberedPlayback } from '../useRememberedPlayback';

const getSetting = vi.hoisted(() => vi.fn<typeof settingsDb.getSetting>());
const updateSetting = vi.hoisted(() =>
  vi.fn<typeof settingsDb.updateSetting>(),
);

const getPlaylists = vi.hoisted(() => vi.fn<typeof service.getPlaylists>());
const savePlaylistPlace = vi.hoisted(() =>
  vi.fn<typeof service.savePlaylistPlace>(),
);

vi.mock('@db/_settings', () => ({ getSetting, updateSetting }));
vi.mock('@services/playlistService', () => ({
  getPlaylists,
  savePlaylistPlace,
}));

const STORED = {
  volume: 0.5,
  muted: false,
  shuffle: false,
  repeat: 'all',
  track_id: 'a',
  playlist_id: null,
  position_ms: 4000,
} as const;

let media: ReturnType<typeof stubMediaElement>;

const renderMemory = async () => {
  const player = createAudioPlayer(
    (id) => Promise.resolve(`asset://${id}`),
    fakeFadeClock().clock,
  );
  const view = renderHook(
    ({ isLibraryLoaded }) => {
      useRememberedPlayback(player, isLibraryLoaded);
    },
    {
      wrapper: TanstackQueryClientProvider,
      initialProps: { isLibraryLoaded: false },
    },
  );
  await act(() => vi.runOnlyPendingTimersAsync());
  const loadLibrary = async () => {
    player.setLibrary([{ id: 'a', file_extension: 'mp3' }]);
    view.rerender({ isLibraryLoaded: true });
    await act(() => vi.runOnlyPendingTimersAsync());
  };
  return { player, loadLibrary };
};

describe('useRememberedPlayback', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    queryClient.clear();
    media = stubMediaElement();
    getSetting.mockReset().mockResolvedValue({ ...STORED });
    updateSetting.mockReset().mockResolvedValue();
    getPlaylists.mockReset().mockResolvedValue([]);
    savePlaylistPlace.mockReset().mockResolvedValue();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('restores once the library is there, without playing, and writes nothing before or for it', async () => {
    const { player, loadLibrary } = await renderMemory();
    act(() => {
      player.setVolume(0.9);
    });
    expect(updateSetting).not.toHaveBeenCalled();

    await loadLibrary();

    expect(player.getState()).toMatchObject({
      loadedTrackId: 'a',
      isPlaying: false,
      volume: 0.5,
      repeat: 'all',
    });
    expect(player.getPosition()).toBe(4);
    expect(media.play).not.toHaveBeenCalled();
    expect(updateSetting).not.toHaveBeenCalled();
  });

  it('stores what changes after the restore, once per change', async () => {
    const { player, loadLibrary } = await renderMemory();
    await loadLibrary();

    act(() => {
      player.setVolume(0.2);
    });
    act(() => {
      media.element().dispatchEvent(new Event('timeupdate'));
    });
    await act(() => vi.runOnlyPendingTimersAsync());

    expect(updateSetting).toHaveBeenCalledOnce();
    expect(updateSetting).toHaveBeenCalledWith('audioPlayer', {
      ...STORED,
      volume: 0.2,
    });
  });

  it('saves the place of a playlist the player plays', async () => {
    const { player, loadLibrary } = await renderMemory();
    await loadLibrary();
    player.setPlaylists([buildPlaylist({ trackIds: ['a'] })]);

    act(() => {
      player.startPlaylist('playlist-1');
    });
    await act(() => vi.runOnlyPendingTimersAsync());

    expect(savePlaylistPlace).toHaveBeenCalledWith('playlist-1', {
      trackId: 'a',
      seconds: 0,
    });
  });

  it('restores only once, also when the stored value reads differently later', async () => {
    const { player, loadLibrary } = await renderMemory();
    await loadLibrary();
    getSetting.mockResolvedValue({ ...STORED, volume: 0.8 });

    act(() => {
      player.setVolume(0.2);
    });
    await act(() => vi.runOnlyPendingTimersAsync());

    expect(player.getState().volume).toBe(0.2);
  });

  it('stores from the first change on when nothing was stored yet', async () => {
    getSetting.mockResolvedValue(null);
    const { player, loadLibrary } = await renderMemory();
    await loadLibrary();

    act(() => {
      player.toggleMute();
    });
    await act(() => vi.runOnlyPendingTimersAsync());

    expect(updateSetting).toHaveBeenCalledWith(
      'audioPlayer',
      expect.objectContaining({ muted: true, track_id: null }),
    );
  });
});
