import { describe, it, expect, beforeEach, vi } from 'vitest';
import { AUDIO_FILE_EXTENSIONS } from '@domain';
import { addOptionsSpies } from './support/addOptionsSpies';
import type * as audioTrackDb from '@db/audio-track';
import type * as systemDb from '@db/_system';
import type {
  convertFileSrc as convertFileSrcType,
  invoke as invokeType,
  pickFiles as pickFilesType,
} from '@platform';

const getAll = vi.hoisted(() => vi.fn<typeof audioTrackDb.getAll>());
const get = vi.hoisted(() => vi.fn<typeof audioTrackDb.get>());
const create = vi.hoisted(() => vi.fn<typeof audioTrackDb.create>());
const removeFiles = vi.hoisted(() => vi.fn<typeof audioTrackDb.removeFiles>());
const update = vi.hoisted(() => vi.fn<typeof audioTrackDb.update>());
const remove = vi.hoisted(() => vi.fn<typeof audioTrackDb.remove>());
const generateAudioTrackId = vi.hoisted(() =>
  vi.fn<typeof audioTrackDb.generateAudioTrackId>(),
);
const addPendingAudioTrackIds = vi.hoisted(() =>
  vi.fn<typeof systemDb.addPendingAudioTrackIds>(),
);
const removePendingAudioTrackIds = vi.hoisted(() =>
  vi.fn<typeof systemDb.removePendingAudioTrackIds>(),
);
const getPendingAudioTrackIds = vi.hoisted(() =>
  vi.fn<typeof systemDb.getPendingAudioTrackIds>(),
);
const addTracksToPlaylist = vi.hoisted(() => vi.fn<() => Promise<void>>());
const invoke = vi.hoisted(() => vi.fn<typeof invokeType>());
const convertFileSrc = vi.hoisted(() => vi.fn<typeof convertFileSrcType>());
const pickFiles = vi.hoisted(() => vi.fn<typeof pickFilesType>());

vi.mock('@db/audio-track', () => ({
  getAll,
  get,
  create,
  removeFiles,
  update,
  remove,
  generateAudioTrackId,
}));
vi.mock('@db/_system', () => ({
  addPendingAudioTrackIds,
  removePendingAudioTrackIds,
  getPendingAudioTrackIds,
}));
vi.mock('@platform', () => ({ invoke, pickFiles, convertFileSrc }));
vi.mock('../playlistService', () => ({ addTracksToPlaylist }));

beforeEach(() => {
  vi.resetModules();
  getAll.mockReset().mockResolvedValue([]);
  get.mockReset().mockResolvedValue(null);
  create.mockReset().mockResolvedValue('new-track');
  removeFiles.mockReset().mockResolvedValue();
  update.mockReset().mockResolvedValue();
  remove.mockReset().mockResolvedValue();
  generateAudioTrackId.mockReset().mockReturnValue('new-track');
  addPendingAudioTrackIds.mockReset().mockResolvedValue();
  removePendingAudioTrackIds.mockReset().mockResolvedValue();
  getPendingAudioTrackIds.mockReset().mockResolvedValue([]);
  invoke.mockReset().mockResolvedValue({ fileSize: 1000, durationMs: 3000 });
  addTracksToPlaylist.mockReset().mockResolvedValue();
  pickFiles.mockReset().mockResolvedValue(null);
  convertFileSrc.mockReset().mockImplementation((path) => `asset://${path}`);
});

describe('getAudioTrackUrl', () => {
  it('answers the URL of the stored file of that id and extension, and names the id when the command fails', async () => {
    const { getAudioTrackUrl } = await import('../audioTrackService');
    invoke.mockResolvedValueOnce('/data/audio/a.mp3');

    await expect(getAudioTrackUrl('a', 'mp3')).resolves.toBe(
      'asset:///data/audio/a.mp3',
    );
    expect(invoke).toHaveBeenCalledWith('get_audio_url', {
      id: 'a',
      extension: 'mp3',
    });

    invoke.mockRejectedValueOnce(new Error('denied'));
    await expect(getAudioTrackUrl('b', 'mp3')).rejects.toMatchObject({
      name: 'AudioTrackUrlError',
      message: expect.stringContaining('b') as string,
    });
  });
});

describe('addAudioTracks', () => {
  it('takes files for the library alone in the order picked, not by name', async () => {
    const { addAudioTracks } = await import('../audioTrackService');

    const failures = await addAudioTracks(
      ['/m/b.pdf', '/m/a.pdf'],
      addOptionsSpies(),
    );

    expect(failures.map(({ fileName }) => fileName)).toEqual([
      'b.pdf',
      'a.pdf',
    ]);
  });

  it('names a file with another extension "unsupported" without inspecting, recording or saving it', async () => {
    const { addAudioTracks } = await import('../audioTrackService');

    const failures = await addAudioTracks(
      ['/music/notes.pdf'],
      addOptionsSpies(),
    );

    expect(failures).toEqual([
      { fileName: 'notes.pdf', reason: 'unsupported' },
    ]);
    expect(invoke).not.toHaveBeenCalled();
    expect(addPendingAudioTrackIds).not.toHaveBeenCalled();
    expect(create).not.toHaveBeenCalled();
  });

  it('names a file with the file name and size of a stored track "duplicate", whatever the stored name, and saves nothing', async () => {
    const { addAudioTracks } = await import('../audioTrackService');
    getAll.mockResolvedValue([
      {
        id: 'old',
        name: 'Renamed since',
        file_extension: 'wav',
        original_filename: 'Song.wav',
        file_size: 1000,
        duration_ms: 3000,
        created_at: 'a',
        updated_at: 'a',
      },
    ]);

    const failures = await addAudioTracks(
      ['C:\\music\\Song.wav'],
      addOptionsSpies(),
    );

    expect(failures).toEqual([{ fileName: 'Song.wav', reason: 'duplicate' }]);
    expect(create).not.toHaveBeenCalled();
  });

  it('adds the others when one file cannot be saved, names that file "failed", and reports each start and each saved track', async () => {
    const { addAudioTracks } = await import('../audioTrackService');
    const reported = addOptionsSpies();
    generateAudioTrackId
      .mockReturnValueOnce('first')
      .mockReturnValueOnce('second');
    create.mockRejectedValueOnce(new Error('disk full'));

    const failures = await addAudioTracks(
      ['/m/One.MP3', '/m/Two.flac'],
      reported,
    );

    expect(failures).toEqual([{ fileName: 'One.MP3', reason: 'failed' }]);
    expect(create).toHaveBeenNthCalledWith(
      2,
      {
        filePath: '/m/Two.flac',
        extension: 'flac',
        originalFilename: 'Two.flac',
        name: 'Two',
        fileSize: 1000,
        durationMs: 3000,
      },
      'second',
    );
    expect(addTracksToPlaylist).not.toHaveBeenCalled();
    expect(reported.onFileStart.mock.calls).toEqual([
      [1, 2],
      [2, 2],
    ]);
    expect(reported.onTrackSaved).toHaveBeenCalledTimes(1);
  });

  it('reports a track as saved and names its file "failed" when the playlist does not take it', async () => {
    const { addAudioTracks } = await import('../audioTrackService');
    const reported = addOptionsSpies();
    addTracksToPlaylist.mockRejectedValueOnce(new Error('locked'));

    const failures = await addAudioTracks(['/m/One.mp3'], {
      ...reported,
      playlistId: 'calm',
    });

    expect(failures).toEqual([{ fileName: 'One.mp3', reason: 'failed' }]);
    expect(reported.onTrackSaved).toHaveBeenCalledTimes(1);
  });

  it('records the id before the file is written and settles it after', async () => {
    const { addAudioTracks } = await import('../audioTrackService');

    await addAudioTracks(['/m/Song.wav'], addOptionsSpies());

    expect(addPendingAudioTrackIds).toHaveBeenCalledWith(['new-track']);
    expect(addPendingAudioTrackIds.mock.invocationCallOrder[0]).toBeLessThan(
      create.mock.invocationCallOrder[0],
    );
    expect(create.mock.invocationCallOrder[0]).toBeLessThan(
      removePendingAudioTrackIds.mock.invocationCallOrder[0],
    );
  });

  it('names a file "failed" when its id cannot be recorded, and writes no file', async () => {
    const { addAudioTracks } = await import('../audioTrackService');
    addPendingAudioTrackIds.mockRejectedValueOnce(new Error('locked'));

    const failures = await addAudioTracks(['/m/Song.wav'], addOptionsSpies());

    expect(failures).toEqual([{ fileName: 'Song.wav', reason: 'failed' }]);
    expect(create).not.toHaveBeenCalled();
  });
});

describe('addAudioTracks file names', () => {
  it('names a track after its whole file name when the name starts with the dot', async () => {
    const { addAudioTracks } = await import('../audioTrackService');

    const failures = await addAudioTracks(['/m/.mp3'], addOptionsSpies());

    expect(failures).toEqual([]);
    expect(create).toHaveBeenCalledWith(
      expect.objectContaining({ name: '.mp3', extension: 'mp3' }),
      'new-track',
    );
  });

  it('names a file with no dot "unsupported", though its whole name is an audio extension', async () => {
    const { addAudioTracks } = await import('../audioTrackService');

    const failures = await addAudioTracks(['/m/wav'], addOptionsSpies());

    expect(failures).toEqual([{ fileName: 'wav', reason: 'unsupported' }]);
  });

  it('adds a file whose name matches a stored track of another size, and one whose size matches a track of another name', async () => {
    const { addAudioTracks } = await import('../audioTrackService');
    getAll.mockResolvedValue([
      {
        id: 'old',
        name: 'Song',
        file_extension: 'wav',
        original_filename: 'Song.wav',
        file_size: 1000,
        duration_ms: null,
        created_at: 'a',
        updated_at: 'a',
      },
    ]);
    invoke.mockResolvedValueOnce({ fileSize: 2000, durationMs: null });

    const sameNameOtherSize = await addAudioTracks(
      ['/m/Song.wav'],
      addOptionsSpies(),
    );
    const sameSizeOtherName = await addAudioTracks(
      ['/m/Other.wav'],
      addOptionsSpies(),
    );

    expect(sameNameOtherSize).toEqual([]);
    expect(sameSizeOtherName).toEqual([]);
    expect(create).toHaveBeenCalledTimes(2);
  });
});

describe('updateAudioTrack', () => {
  it('writes the name of the track whose id is passed, and wraps a failed write in an update error', async () => {
    const { updateAudioTrack } = await import('../audioTrackService');

    await updateAudioTrack('track-1', { name: 'Renamed' });

    expect(update).toHaveBeenCalledWith('track-1', { name: 'Renamed' });

    update.mockRejectedValueOnce(new Error('locked'));
    await expect(
      updateAudioTrack('track-1', { name: 'x' }),
    ).rejects.toMatchObject({ name: 'AudioTrackUpdateError' });
  });
});

describe('deleteAudioTrack', () => {
  it('records the id, deletes the row, then removes the files of the id and forgets it', async () => {
    const { deleteAudioTrack } = await import('../audioTrackService');

    await deleteAudioTrack('track-1');

    expect(addPendingAudioTrackIds).toHaveBeenCalledWith(['track-1']);
    expect(removeFiles).toHaveBeenCalledWith('track-1');
    expect(removePendingAudioTrackIds).toHaveBeenCalledWith(['track-1']);
    expect(addPendingAudioTrackIds.mock.invocationCallOrder[0]).toBeLessThan(
      remove.mock.invocationCallOrder[0],
    );
    expect(remove.mock.invocationCallOrder[0]).toBeLessThan(
      removeFiles.mock.invocationCallOrder[0],
    );
  });

  it('keeps the files and raises a delete error when the row cannot be deleted', async () => {
    const { deleteAudioTrack } = await import('../audioTrackService');
    remove.mockRejectedValueOnce(new Error('locked'));
    get.mockResolvedValue({
      id: 'track-1',
      name: 'Song',
      file_extension: 'wav',
      original_filename: 'Song.wav',
      file_size: 1,
      duration_ms: 1,
      created_at: '',
      updated_at: '',
    });

    await expect(deleteAudioTrack('track-1')).rejects.toMatchObject({
      name: 'AudioTrackDeleteError',
    });

    expect(removeFiles).not.toHaveBeenCalled();
    expect(removePendingAudioTrackIds).toHaveBeenCalledWith(['track-1']);
  });

  it('raises nothing and leaves the id recorded when the files cannot be removed', async () => {
    const { deleteAudioTrack } = await import('../audioTrackService');
    removeFiles.mockRejectedValueOnce(new Error('busy'));

    await expect(deleteAudioTrack('track-1')).resolves.toBeUndefined();

    expect(removePendingAudioTrackIds).not.toHaveBeenCalled();
  });

  it('raises a delete error and deletes no row when the id cannot be recorded', async () => {
    const { deleteAudioTrack } = await import('../audioTrackService');
    addPendingAudioTrackIds.mockRejectedValueOnce(new Error('locked'));

    await expect(deleteAudioTrack('track-1')).rejects.toMatchObject({
      name: 'AudioTrackDeleteError',
    });

    expect(remove).not.toHaveBeenCalled();
  });
});

describe('reading and picking', () => {
  it('gives the stored tracks and wraps a failed read in a load error', async () => {
    const { getAudioTracks } = await import('../audioTrackService');
    getAll.mockResolvedValueOnce([]);

    await expect(getAudioTracks()).resolves.toEqual([]);

    getAll.mockRejectedValueOnce(new Error('locked'));
    await expect(getAudioTracks()).rejects.toMatchObject({
      name: 'AudioTrackLoadError',
    });
  });

  it('asks the dialog for the six audio extensions, gives its answer, and wraps a failed dialog in a pick error', async () => {
    const { pickAudioFiles } = await import('../audioTrackService');
    pickFiles.mockResolvedValueOnce(['/a.mp3']);

    await expect(pickAudioFiles()).resolves.toEqual(['/a.mp3']);
    expect(pickFiles).toHaveBeenCalledWith({
      extensions: AUDIO_FILE_EXTENSIONS,
    });

    pickFiles.mockRejectedValueOnce(new Error('no dialog'));
    await expect(pickAudioFiles()).rejects.toMatchObject({
      name: 'AudioTrackPickError',
    });
  });
});
