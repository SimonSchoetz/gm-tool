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

vi.mock('@services/playlistService', () => ({
  addTracksToPlaylist,
  removeTrackFromPlaylist,
  reorderPlaylistTracks,
  getPlaylists,
  updatePlaylist,
  createPlaylist,
  reorderPlaylists,
  deletePlaylist,
}));

// A failed write throws to the app's Error Boundary, so the hook needs one above it.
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
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.clearAllMocks();
  });

  it('saves a name and a colour typed in one pause as one write, so neither is lost', async () => {
    const { result, invalidateQueries } = renderHookWithQueryClient(() =>
      usePlaylists(),
    );
    await settle(0);

    act(() => {
      result.current.updatePlaylist('playlist-1', { name: 'Combat' });
      result.current.updatePlaylist('playlist-1', { color: '1, 2, 3' });
      result.current.updatePlaylist('playlist-2', { name: 'Exploration' });
    });
    await settle(AUTOSAVE_DELAY_MS);

    expect(updatePlaylist.mock.calls).toEqual([
      ['playlist-1', { name: 'Combat', color: '1, 2, 3' }],
      ['playlist-2', { name: 'Exploration' }],
    ]);
    expect(invalidateQueries).toHaveBeenCalledWith({
      queryKey: ['playlists'],
    });
  });

  it('shows an edit and a new order at once, on the edited playlist only, so nothing snaps back while it saves', async () => {
    getPlaylists.mockResolvedValue([first, second]);
    const { result } = await renderPlaylists();

    act(() => {
      result.current.updatePlaylist('playlist-2', { name: 'Boss' });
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
      queryKey: ['playlists'],
    });
  });

  it('answers a create only once the list holds the new playlist, so opening it is not redirected away', async () => {
    getPlaylists.mockResolvedValue([]);
    const { result, queryClient } = await renderPlaylists();
    const added = buildPlaylist({ id: 'playlist-3' });
    getPlaylists.mockResolvedValue([added]);

    let listedAtResolve: unknown = null;
    await act(async () => {
      const id = await result.current.createPlaylist();
      listedAtResolve = [id, queryClient.getQueryData(['playlists'])];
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
      listedAfter.push(queryClient.getQueryData(['playlists']));
    });
    getPlaylists.mockResolvedValue([first]);
    await act(async () => {
      await result.current.removeTrack('playlist-1', 'a');
      listedAfter.push(queryClient.getQueryData(['playlists']));
    });

    expect(addTracksToPlaylist).toHaveBeenCalledWith('playlist-1', ['a']);
    expect(removeTrackFromPlaylist).toHaveBeenCalledWith('playlist-1', 'a');
    expect(listedAfter).toEqual([[holding], [first]]);
  });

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
      queryKey: ['playlists'],
    });
  });

  it('keeps a track order made before the list was read', async () => {
    getPlaylists.mockReturnValue(new Promise(() => null));
    const { result, queryClient } = await renderPlaylists();

    act(() => {
      result.current.reorderTracks('playlist-1', ['b', 'a']);
    });
    await settle(0);

    expect(queryClient.getQueryData(['playlists'])).toBeUndefined();
    expect(reorderPlaylistTracks).toHaveBeenCalledWith('playlist-1', [
      'b',
      'a',
    ]);
  });

  it('deletes the playlist of the id passed and drops it from the list before answering', async () => {
    getPlaylists.mockResolvedValue([first, second]);
    const { result, queryClient } = await renderPlaylists();
    getPlaylists.mockResolvedValue([second]);

    let listedAtResolve: unknown = null;
    await act(async () => {
      await result.current.deletePlaylist('playlist-1');
      listedAtResolve = queryClient.getQueryData(['playlists']);
    });

    expect(deletePlaylist).toHaveBeenCalledWith('playlist-1');
    expect(listedAtResolve).toEqual([second]);
  });
});
