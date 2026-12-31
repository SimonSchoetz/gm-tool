import { createElement, type ReactNode } from 'react';
import { act, renderHook } from '@testing-library/react';
import { QueryClientProvider } from '@tanstack/react-query';
import { ErrorBoundary } from 'react-error-boundary';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { buildPlaylist } from '@/__tests__/support/buildPlaylist';
import type * as service from '@services/playlistService';
import {
  renderHookWithQueryClient,
  settle,
} from '../../__tests__/support/renderHookWithQueryClient';
import { AUTOSAVE_DELAY_MS } from '../../createAutosaveQueue';
import { createQueryClient } from '../../queryClient';
import { playlistKeys } from '../playlistKeys';
import { usePlaylists } from '../usePlaylists';

const getPlaylists = vi.hoisted(() => vi.fn<typeof service.getPlaylists>());
const updatePlaylist = vi.hoisted(() => vi.fn<typeof service.updatePlaylist>());
const createPlaylist = vi.hoisted(() => vi.fn<typeof service.createPlaylist>());
const reorderPlaylists = vi.hoisted(() =>
  vi.fn<typeof service.reorderPlaylists>(),
);
const deletePlaylist = vi.hoisted(() => vi.fn<typeof service.deletePlaylist>());

const addTracksToPlaylist = vi.hoisted(() =>
  vi.fn<typeof service.addTracksToPlaylist>(),
);
const removeTrackFromPlaylist = vi.hoisted(() =>
  vi.fn<typeof service.removeTrackFromPlaylist>(),
);
const reorderPlaylistTracks = vi.hoisted(() =>
  vi.fn<typeof service.reorderPlaylistTracks>(),
);
const savePlaylistPlace = vi.hoisted(() =>
  vi.fn<typeof service.savePlaylistPlace>(),
);

vi.mock('@services/playlistService', () => ({
  addTracksToPlaylist,
  removeTrackFromPlaylist,
  reorderPlaylistTracks,
  getPlaylists,
  updatePlaylist,
  createPlaylist,
  reorderPlaylists,
  deletePlaylist,
  savePlaylistPlace,
}));

const boundedWrapper =
  (queryClient: ReturnType<typeof createQueryClient>) =>
  ({ children }: { children: ReactNode }) =>
    createElement(
      ErrorBoundary,
      { fallback: null },
      createElement(QueryClientProvider, { client: queryClient }, children),
    );

const first = buildPlaylist({ id: 'playlist-1', name: 'Exploration' });
const second = buildPlaylist({ id: 'playlist-2', name: 'Combat' });

const renderPlaylists = async () => {
  const rendered = renderHookWithQueryClient(() => usePlaylists());
  await settle(0);
  return rendered;
};

describe('usePlaylists', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    getPlaylists.mockResolvedValue([]);
    updatePlaylist.mockResolvedValue();
    createPlaylist.mockResolvedValue('playlist-3');
    reorderPlaylists.mockResolvedValue();
    deletePlaylist.mockResolvedValue();
    addTracksToPlaylist.mockResolvedValue();
    removeTrackFromPlaylist.mockResolvedValue();
    reorderPlaylistTracks.mockResolvedValue();
    savePlaylistPlace.mockResolvedValue();
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.clearAllMocks();
  });

  it('lists no playlist until the stored ones are read', async () => {
    getPlaylists.mockReturnValue(new Promise(() => null));

    const { result } = await renderPlaylists();

    expect(result.current.playlists).toEqual([]);
  });

  it('saves a name and a colour typed in one pause as one write, so neither is lost', async () => {
    const { result, invalidateQueries } = renderHookWithQueryClient(() =>
      usePlaylists(),
    );
    await settle(0);

    act(() => {
      result.current.updateNameAndColor('playlist-1', { name: 'Combat' });
      result.current.updateNameAndColor('playlist-1', { color: '1, 2, 3' });
      result.current.updateNameAndColor('playlist-2', { name: 'Exploration' });
    });
    await settle(AUTOSAVE_DELAY_MS);

    expect(updatePlaylist.mock.calls).toEqual([
      ['playlist-1', { name: 'Combat', color: '1, 2, 3' }],
      ['playlist-2', { name: 'Exploration' }],
    ]);
    expect(invalidateQueries).toHaveBeenCalledWith({
      queryKey: playlistKeys.list(),
    });
  });

  it('shows an edit and a new order at once, on the edited playlist only, so nothing snaps back while it saves', async () => {
    getPlaylists.mockResolvedValue([first, second]);
    const { result } = await renderPlaylists();

    act(() => {
      result.current.updateNameAndColor('playlist-2', { name: 'Boss' });
    });
    await settle(0);
    expect(result.current.playlists.map(({ name }) => name)).toEqual([
      'Exploration',
      'Boss',
    ]);

    act(() => {
      result.current.reorderPlaylists(['playlist-2', 'playlist-1']);
    });
    await settle(0);
    expect(result.current.playlists.map(({ id }) => id)).toEqual([
      'playlist-2',
      'playlist-1',
    ]);
    expect(reorderPlaylists).toHaveBeenCalledWith(['playlist-2', 'playlist-1']);
  });

  it('reads the stored order again when a new order cannot be saved', async () => {
    getPlaylists.mockResolvedValue([first, second]);
    reorderPlaylists.mockRejectedValue(new Error('locked'));
    const queryClient = createQueryClient();
    const invalidateQueries = vi.spyOn(queryClient, 'invalidateQueries');
    const { result } = renderHook(() => usePlaylists(), {
      wrapper: boundedWrapper(queryClient),
    });
    await settle(0);

    act(() => {
      result.current.reorderPlaylists(['playlist-2', 'playlist-1']);
    });
    await settle(0);

    expect(invalidateQueries).toHaveBeenCalledWith({
      queryKey: playlistKeys.list(),
    });
  });

  it('answers a create only once the list holds the new playlist, so opening it is not redirected away', async () => {
    const { result, queryClient } = await renderPlaylists();
    const added = buildPlaylist({ id: 'playlist-3' });
    getPlaylists.mockResolvedValue([added]);

    let listedAtResolve: unknown = null;
    await act(async () => {
      const id = await result.current.createPlaylist();
      listedAtResolve = [id, queryClient.getQueryData(playlistKeys.list())];
    });

    expect(listedAtResolve).toEqual(['playlist-3', [added]]);
  });

  it('adds and removes tracks of the playlist passed, answering only once the list is read again', async () => {
    const holding = { ...first, trackIds: ['a'] };
    getPlaylists.mockResolvedValue([first]);
    const { result, queryClient } = await renderPlaylists();
    const listedAfter: unknown[] = [];

    getPlaylists.mockResolvedValue([holding]);
    await act(async () => {
      await result.current.addTracks('playlist-1', ['a']);
      listedAfter.push(queryClient.getQueryData(playlistKeys.list()));
    });
    getPlaylists.mockResolvedValue([first]);
    await act(async () => {
      await result.current.removeTrack('playlist-1', 'a');
      listedAfter.push(queryClient.getQueryData(playlistKeys.list()));
    });

    expect(addTracksToPlaylist).toHaveBeenCalledWith('playlist-1', ['a']);
    expect(removeTrackFromPlaylist).toHaveBeenCalledWith('playlist-1', 'a');
    expect(listedAfter).toEqual([[holding], [first]]);
  });

  it('shows an added and a removed track before the write has finished, so a tick does not jump back', async () => {
    getPlaylists.mockResolvedValue([
      buildPlaylist({ id: 'playlist-1', trackIds: ['a'] }),
    ]);
    addTracksToPlaylist.mockReturnValue(new Promise(() => null));
    removeTrackFromPlaylist.mockReturnValue(new Promise(() => null));
    const { result } = await renderPlaylists();

    act(() => {
      void result.current.addTracks('playlist-1', ['a', 'b']);
    });
    await settle(0);
    expect(result.current.playlists[0].trackIds).toEqual(['a', 'b']);

    act(() => {
      void result.current.removeTrack('playlist-1', 'a');
    });
    await settle(0);
    expect(result.current.playlists[0].trackIds).toEqual(['b']);
  });

  it('keeps a tick when a list read that started before it answers afterwards, and cancels no other read', async () => {
    const stored = buildPlaylist({ id: 'playlist-1', trackIds: ['a'] });
    getPlaylists.mockResolvedValueOnce([stored]);
    addTracksToPlaylist.mockReturnValue(new Promise(() => null));
    const { result, queryClient } = renderHookWithQueryClient(() =>
      usePlaylists(),
    );
    await settle(0);
    let answer: () => void = () => null;
    getPlaylists.mockReturnValueOnce(
      new Promise((resolve) => {
        answer = () => {
          resolve([stored]);
        };
      }),
    );

    const other = queryClient.query({
      queryKey: ['other'],
      queryFn: () =>
        new Promise((resolve) => {
          setTimeout(() => {
            resolve('read');
          }, 1);
        }),
    });

    act(() => {
      void queryClient.invalidateQueries({ queryKey: playlistKeys.list() });
      void result.current.addTracks('playlist-1', ['b']);
    });
    await settle(0);
    answer();
    await settle(1);

    expect(result.current.playlists[0].trackIds).toEqual(['a', 'b']);
    await expect(other).resolves.toBe('read');
  });

  it.each(['added', 'removed'] as const)(
    'reads the stored tracks again when a track %s at once cannot be saved',
    async (change) => {
      getPlaylists.mockResolvedValue([first]);
      addTracksToPlaylist.mockRejectedValue(new Error('locked'));
      removeTrackFromPlaylist.mockRejectedValue(new Error('locked'));
      const queryClient = createQueryClient();
      const invalidateQueries = vi.spyOn(queryClient, 'invalidateQueries');
      const { result } = renderHook(() => usePlaylists(), {
        wrapper: boundedWrapper(queryClient),
      });
      await settle(0);

      act(() => {
        const write =
          change === 'added'
            ? result.current.addTracks('playlist-1', ['b'])
            : result.current.removeTrack('playlist-1', 'b');
        write.catch(() => null);
      });
      await settle(0);

      expect(invalidateQueries).toHaveBeenCalledWith({
        queryKey: playlistKeys.list(),
      });
    },
  );

  it('shows a new track order at once on that playlist only, and saves it', async () => {
    getPlaylists.mockResolvedValue([
      { ...first, trackIds: ['a', 'b'] },
      { ...second, trackIds: ['c'] },
    ]);
    const { result } = await renderPlaylists();

    act(() => {
      result.current.reorderTracks('playlist-1', ['b', 'a']);
    });
    await settle(0);

    expect(result.current.playlists).toEqual([
      { ...first, trackIds: ['b', 'a'] },
      { ...second, trackIds: ['c'] },
    ]);
    expect(reorderPlaylistTracks).toHaveBeenCalledWith('playlist-1', [
      'b',
      'a',
    ]);
  });

  it('reads the stored track order again when a new one cannot be saved', async () => {
    getPlaylists.mockResolvedValue([first]);
    reorderPlaylistTracks.mockRejectedValue(new Error('locked'));
    const queryClient = createQueryClient();
    const invalidateQueries = vi.spyOn(queryClient, 'invalidateQueries');
    const { result } = renderHook(() => usePlaylists(), {
      wrapper: boundedWrapper(queryClient),
    });
    await settle(0);

    act(() => {
      result.current.reorderTracks('playlist-1', ['b', 'a']);
    });
    await settle(0);

    expect(invalidateQueries).toHaveBeenCalledWith({
      queryKey: playlistKeys.list(),
    });
  });

  it('saves a track order made before the list was read, leaving the list to that read', async () => {
    getPlaylists.mockReturnValue(new Promise(() => null));
    const { result, queryClient } = await renderPlaylists();

    act(() => {
      result.current.reorderTracks('playlist-1', ['b', 'a']);
    });
    await settle(0);

    expect(queryClient.getQueryData(playlistKeys.list())).toBeUndefined();
    expect(reorderPlaylistTracks).toHaveBeenCalledWith('playlist-1', [
      'b',
      'a',
    ]);
  });

  it('saves a setting at once, showing it on that playlist before the list is read again', async () => {
    getPlaylists.mockResolvedValue([first, second]);
    const { result, queryClient } = await renderPlaylists();
    getPlaylists.mockReturnValue(new Promise(() => null));

    act(() => {
      result.current.updateSettings('playlist-2', { shuffle: 1 });
    });

    expect(queryClient.getQueryData(playlistKeys.list())).toEqual([
      first,
      { ...second, shuffle: 1 },
    ]);
    getPlaylists.mockClear();
    await settle(0);
    expect(updatePlaylist).toHaveBeenCalledWith('playlist-2', { shuffle: 1 });
    expect(getPlaylists).toHaveBeenCalled();
  });

  it('saves a place and shows it on that playlist, without reading the list again', async () => {
    getPlaylists.mockResolvedValue([first, second]);
    const { result, queryClient } = await renderPlaylists();
    getPlaylists.mockClear();

    act(() => {
      result.current.savePlace('playlist-2', { trackId: 'a', seconds: 4.5 });
    });
    await settle(0);

    expect(savePlaylistPlace).toHaveBeenCalledWith('playlist-2', {
      trackId: 'a',
      seconds: 4.5,
    });
    expect(queryClient.getQueryData(playlistKeys.list())).toEqual([
      first,
      { ...second, resume_track_id: 'a', resume_position_ms: 4500 },
    ]);
    expect(getPlaylists).not.toHaveBeenCalled();
  });

  it('reads the list again after a place saved while it was being read, so that read is not lost', async () => {
    getPlaylists.mockResolvedValue([first]);
    const { result, queryClient } = await renderPlaylists();
    getPlaylists.mockReturnValueOnce(new Promise(() => null));
    act(() => {
      void queryClient.invalidateQueries({ queryKey: playlistKeys.list() });
    });
    getPlaylists.mockResolvedValue([first, second]);

    act(() => {
      result.current.savePlace('playlist-1', null);
    });
    await settle(0);

    expect(queryClient.getQueryData(playlistKeys.list())).toEqual([
      first,
      second,
    ]);
  });

  it('leaves other reads running when it saves a place, also before the list was read', async () => {
    getPlaylists.mockReturnValue(new Promise(() => null));
    const { result, queryClient, invalidateQueries } = await renderPlaylists();
    let release: (value: string) => void = vi.fn();
    const other = queryClient.query({
      queryKey: ['other'],
      queryFn: () =>
        new Promise<string>((resolve) => {
          release = resolve;
        }),
    });
    await queryClient.cancelQueries({ queryKey: playlistKeys.list() });

    act(() => {
      result.current.savePlace('playlist-1', null);
    });
    await settle(0);
    release('kept');

    await expect(other).resolves.toBe('kept');
    expect(invalidateQueries).not.toHaveBeenCalled();
    expect(queryClient.getQueryData(playlistKeys.list())).toBeUndefined();
  });

  it('reads the stored places again when one cannot be saved', async () => {
    getPlaylists.mockResolvedValue([first]);
    savePlaylistPlace.mockRejectedValue(new Error('locked'));
    const queryClient = createQueryClient();
    const invalidateQueries = vi.spyOn(queryClient, 'invalidateQueries');
    const { result } = renderHook(() => usePlaylists(), {
      wrapper: boundedWrapper(queryClient),
    });
    await settle(0);

    act(() => {
      result.current.savePlace('playlist-1', null);
    });
    await settle(0);

    expect(invalidateQueries).toHaveBeenCalledWith({
      queryKey: playlistKeys.list(),
    });
  });

  it('deletes the playlist of the id passed and drops it from the list before answering', async () => {
    getPlaylists.mockResolvedValue([first, second]);
    const { result, queryClient } = await renderPlaylists();
    getPlaylists.mockResolvedValue([second]);

    let listedAtResolve: unknown = null;
    await act(async () => {
      await result.current.deletePlaylist('playlist-1');
      listedAtResolve = queryClient.getQueryData(playlistKeys.list());
    });

    expect(deletePlaylist).toHaveBeenCalledWith('playlist-1');
    expect(listedAtResolve).toEqual([second]);
  });
});
