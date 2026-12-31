import { act } from '@testing-library/react';
import { useMutation } from '@tanstack/react-query';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { AudioTrackAddFailure } from '@domain';
import type * as service from '@services/audioTrackService';
import {
  renderHookWithQueryClient,
  settle,
} from '../../__tests__/support/renderHookWithQueryClient';
import { playlistListQueryOptions } from '../../playlists';
import { audioTrackKeys } from '../audioTrackKeys';
import { useAddAudioTracks } from '../useAddAudioTracks';

const pickAudioFiles = vi.hoisted(() => vi.fn<typeof service.pickAudioFiles>());
const addAudioTracks = vi.hoisted(() => vi.fn<typeof service.addAudioTracks>());

vi.mock('@services/audioTrackService', () => ({
  pickAudioFiles,
  addAudioTracks,
}));

const deferAdd = () => {
  let finish: ((failures: AudioTrackAddFailure[]) => void) | null = null;
  const added = new Promise<AudioTrackAddFailure[]>((resolve) => {
    finish = resolve;
  });
  return {
    added,
    finish: (failures: AudioTrackAddFailure[] = []) => {
      finish?.(failures);
    },
  };
};

describe('useAddAudioTracks', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    pickAudioFiles.mockReset().mockResolvedValue(['/a.wav', '/b.wav']);
    addAudioTracks.mockReset().mockResolvedValue([]);
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('calls the service once for a second add in the same call stack as the first and reports that it was refused', async () => {
    const deferred = deferAdd();
    addAudioTracks.mockReturnValue(deferred.added);
    const { result } = renderHookWithQueryClient(() => ({
      first: useAddAudioTracks(null),
      second: useAddAudioTracks(null),
    }));

    const dispatched: boolean[] = [];
    act(() => {
      dispatched.push(result.current.first.addTracks());
      dispatched.push(result.current.second.addTracks());
    });
    await settle(0);
    deferred.finish();
    await settle(0);

    expect(dispatched).toEqual([true, false]);
    expect(pickAudioFiles).toHaveBeenCalledTimes(1);
    expect(addAudioTracks).toHaveBeenCalledTimes(1);
  });

  it('reports every instance as adding while an add runs, and none after it ended', async () => {
    const deferred = deferAdd();
    addAudioTracks.mockReturnValue(deferred.added);
    const { result } = renderHookWithQueryClient(() => ({
      adder: useAddAudioTracks(null),
      sibling: useAddAudioTracks(null),
    }));

    act(() => {
      result.current.adder.addTracks();
    });
    await settle(0);

    expect(result.current.sibling.isAdding).toBe(true);

    deferred.finish();
    await settle(0);

    expect(result.current.sibling.isAdding).toBe(false);
  });

  it('shows the progress while adding and the failures with the number of picked files after it, for every instance', async () => {
    const deferred = deferAdd();
    addAudioTracks.mockImplementation((_paths, { onFileStart }) => {
      onFileStart(2, 2);
      return deferred.added;
    });
    const { result } = renderHookWithQueryClient(() => ({
      adder: useAddAudioTracks(null),
      sibling: useAddAudioTracks(null),
    }));

    act(() => {
      result.current.adder.addTracks();
    });
    await settle(0);

    expect(result.current.sibling.progress).toEqual({ current: 2, total: 2 });

    deferred.finish([{ fileName: 'b.wav', reason: 'duplicate' }]);
    await settle(0);

    expect(result.current.sibling).toMatchObject({
      progress: null,
      failures: [{ fileName: 'b.wav', reason: 'duplicate' }],
      pickedTotal: 2,
    });
  });

  it('changes nothing when the dialog is cancelled, the notice of the earlier add included', async () => {
    addAudioTracks.mockResolvedValueOnce([
      { fileName: 'a.wav', reason: 'failed' },
    ]);
    const { result } = renderHookWithQueryClient(() => useAddAudioTracks(null));
    act(() => {
      result.current.addTracks();
    });
    await settle(0);
    pickAudioFiles.mockResolvedValue(null);

    act(() => {
      result.current.addTracks();
    });
    await settle(0);

    expect(addAudioTracks).toHaveBeenCalledTimes(1);
    expect(result.current.failures).toEqual([
      { fileName: 'a.wav', reason: 'failed' },
    ]);
  });

  it('replaces the notice of an earlier add when files are added again, and empties it when dismissed', async () => {
    addAudioTracks
      .mockResolvedValueOnce([{ fileName: 'a.wav', reason: 'failed' }])
      .mockResolvedValueOnce([]);
    const { result } = renderHookWithQueryClient(() => useAddAudioTracks(null));
    act(() => {
      result.current.addTracks();
    });
    await settle(0);
    expect(result.current.failures).toHaveLength(1);

    act(() => {
      result.current.addTracks();
    });
    await settle(0);

    expect(result.current.failures).toEqual([]);

    addAudioTracks.mockResolvedValueOnce([
      { fileName: 'c.wav', reason: 'failed' },
    ]);
    act(() => {
      result.current.addTracks();
    });
    await settle(0);
    act(() => {
      result.current.dismissFailures();
    });
    await settle(0);

    expect(result.current.failures).toEqual([]);
  });

  it('adds into the playlist open at the pick, not the one open when the files arrive, and reads the playlists again after each saved track', async () => {
    let pick: (paths: string[]) => void = () => null;
    pickAudioFiles.mockReturnValue(
      new Promise((resolve) => {
        pick = resolve;
      }),
    );
    addAudioTracks.mockImplementation((_paths, { onTrackSaved }) => {
      onTrackSaved();
      return Promise.resolve([]);
    });
    const { result, rerender, invalidateQueries } = renderHookWithQueryClient(
      (playlistId: string) => useAddAudioTracks(playlistId),
      { initialProps: 'playlist-1' },
    );

    act(() => {
      result.current.addTracks();
    });
    await settle(0);
    rerender('playlist-2');
    pick(['/a.wav']);
    await settle(0);

    expect(addAudioTracks.mock.calls[0][1].playlistId).toBe('playlist-1');
    expect(invalidateQueries).toHaveBeenCalledWith({
      queryKey: playlistListQueryOptions().queryKey,
    });
  });

  it('invalidates the track list after each saved track, and never the status', async () => {
    addAudioTracks.mockImplementation((_paths, { onTrackSaved }) => {
      onTrackSaved();
      onTrackSaved();
      return Promise.resolve([]);
    });
    const { result, invalidateQueries } = renderHookWithQueryClient(() =>
      useAddAudioTracks(null),
    );

    act(() => {
      result.current.addTracks();
    });
    await settle(0);

    expect(invalidateQueries).toHaveBeenCalledTimes(2);
    expect(invalidateQueries).toHaveBeenCalledWith({
      queryKey: audioTrackKeys.list(),
    });
  });

  it('reports no progress, no failures and no picked files before any add', () => {
    const { result } = renderHookWithQueryClient(() => useAddAudioTracks(null));

    expect(result.current).toMatchObject({
      progress: null,
      failures: [],
      pickedTotal: 0,
      isAdding: false,
    });
  });

  it('starts no add when the dialog answers with no file', async () => {
    pickAudioFiles.mockResolvedValue([]);
    const { result } = renderHookWithQueryClient(() => useAddAudioTracks(null));

    act(() => {
      result.current.addTracks();
    });
    await settle(0);

    expect(addAudioTracks).not.toHaveBeenCalled();
    expect(result.current.progress).toBeNull();
  });

  it('shows the first file as not yet started and no notice while a new add runs after one that failed', async () => {
    addAudioTracks.mockResolvedValueOnce([
      { fileName: 'a.wav', reason: 'failed' },
    ]);
    const { result } = renderHookWithQueryClient(() => useAddAudioTracks(null));
    act(() => {
      result.current.addTracks();
    });
    await settle(0);
    const deferred = deferAdd();
    addAudioTracks.mockReturnValue(deferred.added);

    act(() => {
      result.current.addTracks();
    });
    await settle(0);

    expect(result.current.progress).toEqual({ current: 0, total: 2 });
    expect(result.current.failures).toEqual([]);
  });

  it('counts only its own add: another running mutation neither shows as an add nor refuses one', async () => {
    const other = deferAdd();
    const { result } = renderHookWithQueryClient(() => ({
      add: useAddAudioTracks(null),
      other: useMutation({
        mutationKey: ['another-mutation'],
        mutationFn: () => other.added,
      }),
    }));
    act(() => {
      result.current.other.mutate();
    });
    await settle(0);

    expect(result.current.add.isAdding).toBe(false);

    let dispatched = false;
    act(() => {
      dispatched = result.current.add.addTracks();
    });
    await settle(0);

    expect(dispatched).toBe(true);
    expect(addAudioTracks).toHaveBeenCalledTimes(1);
  });
});
