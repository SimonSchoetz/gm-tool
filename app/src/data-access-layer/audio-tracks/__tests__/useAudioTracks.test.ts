import { act } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { AudioTrack } from '@db/audio-track';
import { buildAudioTrack } from '@/__tests__/support/buildAudioTrack';
import type * as service from '@services/audioTrackService';
import { AUTOSAVE_DELAY_MS } from '../../createAutosaveQueue';
import {
  renderHookWithQueryClient,
  settle,
} from '../../__tests__/support/renderHookWithQueryClient';
import { playlistListQueryOptions } from '../../playlists';
import { audioTrackKeys } from '../audioTrackKeys';
import { useAudioTracks } from '../useAudioTracks';

const getAudioTracks = vi.hoisted(() => vi.fn<typeof service.getAudioTracks>());
const updateAudioTrack = vi.hoisted(() =>
  vi.fn<typeof service.updateAudioTrack>(),
);
const deleteAudioTrack = vi.hoisted(() =>
  vi.fn<typeof service.deleteAudioTrack>(),
);

vi.mock('@services/audioTrackService', () => ({
  getAudioTracks,
  updateAudioTrack,
  deleteAudioTrack,
}));

const TRACKS = [
  buildAudioTrack({ id: 'a', name: 'Alpha' }),
  buildAudioTrack({ id: 'b', name: 'Beta' }),
];

const renderLoaded = async () => {
  const rendered = renderHookWithQueryClient(() => useAudioTracks());
  await settle(0);
  return rendered;
};

describe('useAudioTracks', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    getAudioTracks.mockReset().mockResolvedValue(TRACKS);
    updateAudioTrack.mockReset().mockResolvedValue();
    deleteAudioTrack.mockReset().mockResolvedValue();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('says the list is loaded only once it has been read, so an empty list is not mistaken for one still loading', async () => {
    getAudioTracks.mockReturnValue(new Promise(() => null));
    const pending = renderHookWithQueryClient(() => useAudioTracks());
    await settle(0);

    expect(pending.result.current.isLoaded).toBe(false);

    getAudioTracks.mockResolvedValue([]);
    const loaded = renderHookWithQueryClient(() => useAudioTracks());
    await settle(0);

    expect(loaded.result.current.isLoaded).toBe(true);
  });

  it('shows an edited name in the list at once and saves it only after the autosave delay, to the edited track alone', async () => {
    const { result, queryClient } = await renderLoaded();

    act(() => {
      result.current.updateTrack('a', { name: 'Alpha 2' });
    });

    expect(
      queryClient
        .getQueryData<AudioTrack[]>(audioTrackKeys.list())
        ?.map((track) => [track.id, track.name]),
    ).toEqual([
      ['a', 'Alpha 2'],
      ['b', 'Beta'],
    ]);
    expect(updateAudioTrack).not.toHaveBeenCalled();
    await settle(AUTOSAVE_DELAY_MS);
    expect(updateAudioTrack).toHaveBeenCalledExactlyOnceWith('a', {
      name: 'Alpha 2',
    });
  });

  it('saves an edit made before the list is loaded without writing the list cache', async () => {
    getAudioTracks.mockReturnValue(new Promise(() => null));
    const { result, queryClient } = renderHookWithQueryClient(() =>
      useAudioTracks(),
    );

    act(() => {
      result.current.updateTrack('a', { name: 'Alpha 2' });
    });
    await settle(AUTOSAVE_DELAY_MS);

    expect(queryClient.getQueryData(audioTrackKeys.list())).toBeUndefined();
    expect(updateAudioTrack).toHaveBeenCalledExactlyOnceWith('a', {
      name: 'Alpha 2',
    });
  });

  it('saves the later of two edits to one track once, and the edits of two tracks each', async () => {
    const { result } = await renderLoaded();

    act(() => {
      result.current.updateTrack('a', { name: 'Al' });
      result.current.updateTrack('a', { name: 'Alp' });
      result.current.updateTrack('b', { name: 'Be' });
    });
    await settle(AUTOSAVE_DELAY_MS);

    expect(updateAudioTrack.mock.calls).toEqual([
      ['a', { name: 'Alp' }],
      ['b', { name: 'Be' }],
    ]);
  });

  it('invalidates the track list once the save has finished, and not before', async () => {
    let finishSave: (() => void) | null = null;
    updateAudioTrack.mockReturnValue(
      new Promise<void>((resolve) => {
        finishSave = resolve;
      }),
    );
    const { result, invalidateQueries } = await renderLoaded();

    act(() => {
      result.current.updateTrack('a', { name: 'Alpha 2' });
    });
    await settle(AUTOSAVE_DELAY_MS);
    expect(invalidateQueries).not.toHaveBeenCalled();

    await act(async () => {
      finishSave?.();
      await vi.advanceTimersByTimeAsync(0);
    });

    expect(invalidateQueries).toHaveBeenCalledWith({
      queryKey: audioTrackKeys.list(),
    });
  });

  it('deletes the track whose id is passed and resolves only after the list has been read again', async () => {
    const { result, invalidateQueries } = await renderLoaded();
    getAudioTracks.mockClear();
    getAudioTracks.mockResolvedValue([TRACKS[1]]);

    await act(() => result.current.deleteTrack('a'));
    await settle(0);

    expect(deleteAudioTrack).toHaveBeenCalledExactlyOnceWith('a');
    expect(invalidateQueries.mock.calls).toEqual([
      [{ queryKey: audioTrackKeys.list() }],
      // The playlists that held the track have lost it.
      [{ queryKey: playlistListQueryOptions().queryKey }],
    ]);
    expect(getAudioTracks).toHaveBeenCalledTimes(1);
    expect(result.current.tracks.map((track) => track.id)).toEqual(['b']);
  });
});
