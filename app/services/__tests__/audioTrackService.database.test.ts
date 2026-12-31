// @vitest-environment node
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { addOptionsSpies } from './support/addOptionsSpies';
import {
  answerHostCommand,
  answerHostCommandFailing,
  SAVED_AUDIO_FILE_SIZE,
} from './support/hostCommands';

vi.mock('@tauri-apps/plugin-sql', async () => {
  const { openTestDatabase } =
    await import('@db/__tests__/support/sqlite-test-database');
  return { default: { load: () => Promise.resolve(openTestDatabase()) } };
});

const invoke = vi.hoisted(() =>
  vi.fn<
    (command: string, args?: Record<string, unknown>) => Promise<unknown>
  >(),
);
vi.mock('@tauri-apps/api/core', () => ({ invoke }));

const load = async () => {
  const audioTrackService = await import('@services/audioTrackService');
  const audioTrackDb = await import('@db/audio-track');
  const systemDb = await import('@db/_system');
  return { audioTrackService, audioTrackDb, systemDb };
};

const deletedFileIds = () => [
  ...new Set(
    invoke.mock.calls
      .filter(([command]) => command === 'delete_audio')
      .map(([, args]) => args?.id),
  ),
];

beforeEach(() => {
  vi.resetModules();
  invoke.mockReset().mockImplementation(answerHostCommand);
});

describe('the startup audio cleanup against the database', () => {
  it('removes the files of a recorded track no row names, keeps a recorded track a row names, and empties the record', async () => {
    const { audioTrackService, audioTrackDb, systemDb } = await load();
    const keptId = audioTrackDb.generateAudioTrackId();
    await audioTrackDb.create(
      {
        filePath: '/m/Kept.wav',
        extension: 'wav',
        originalFilename: 'Kept.wav',
        name: 'Kept',
        fileSize: 10,
        durationMs: null,
      },
      keptId,
    );
    const abandonedId = audioTrackDb.generateAudioTrackId();
    await systemDb.addPendingAudioTrackIds([abandonedId, keptId]);

    await audioTrackService.cleanUpAbandonedAudioFiles();

    expect(deletedFileIds()).toEqual([abandonedId]);
    expect((await audioTrackDb.getAll()).map((track) => track.id)).toEqual([
      keptId,
    ]);
    expect(await systemDb.getPendingAudioTrackIds()).toEqual([]);
  });

  it('touches no file that was never recorded, however many tracks have no row', async () => {
    const { audioTrackService, systemDb } = await load();
    await systemDb.addPendingAudioTrackIds(['recorded']);

    await audioTrackService.cleanUpAbandonedAudioFiles();

    expect(deletedFileIds()).toEqual(['recorded']);
  });

  it('keeps a recorded track whose file could not be removed recorded, and removes it at the next run', async () => {
    const { audioTrackService, systemDb } = await load();
    await systemDb.addPendingAudioTrackIds(['abandoned']);
    invoke.mockImplementation(answerHostCommandFailing('delete_audio'));

    await audioTrackService.cleanUpAbandonedAudioFiles();

    expect(await systemDb.getPendingAudioTrackIds()).toEqual(['abandoned']);

    invoke.mockImplementation(answerHostCommand);
    await audioTrackService.cleanUpAbandonedAudioFiles();

    expect(await systemDb.getPendingAudioTrackIds()).toEqual([]);
  });
});

describe('adding tracks against the database', () => {
  it('stores a row named after the file without its extension with the inspected size and length, and leaves the record empty', async () => {
    const { audioTrackService, audioTrackDb, systemDb } = await load();

    const failures = await audioTrackService.addAudioTracks(
      ['/music/Tavern Song.WAV'],
      addOptionsSpies(),
    );

    expect(failures).toEqual([]);
    const [track] = await audioTrackDb.getAll();
    expect(track).toMatchObject({
      name: 'Tavern Song',
      file_extension: 'wav',
      original_filename: 'Tavern Song.WAV',
      file_size: SAVED_AUDIO_FILE_SIZE,
      duration_ms: 3000,
    });
    expect(await systemDb.getPendingAudioTrackIds()).toEqual([]);
  });

  it('names the second of two picked files with the same name and size "duplicate"', async () => {
    const { audioTrackService, audioTrackDb } = await load();

    const failures = await audioTrackService.addAudioTracks(
      ['/a/Song.mp3', '/b/Song.mp3'],
      addOptionsSpies(),
    );

    expect(failures).toEqual([{ fileName: 'Song.mp3', reason: 'duplicate' }]);
    expect(await audioTrackDb.getAll()).toHaveLength(1);
  });

  it('deletes the row and the files of a track, leaves the other track, and empties the record', async () => {
    const { audioTrackService, audioTrackDb, systemDb } = await load();
    await audioTrackService.addAudioTracks(
      ['/m/One.wav', '/m/Two.wav'],
      addOptionsSpies(),
    );
    const [one, two] = await audioTrackDb.getAll();
    invoke.mockClear();

    await audioTrackService.deleteAudioTrack(one.id);

    expect((await audioTrackDb.getAll()).map((track) => track.id)).toEqual([
      two.id,
    ]);
    expect(deletedFileIds()).toEqual([one.id]);
    expect(await systemDb.getPendingAudioTrackIds()).toEqual([]);
  });

  it('keeps the track and its files when the row cannot be deleted, and forgets the record', async () => {
    const { audioTrackService, audioTrackDb, systemDb } = await load();
    await audioTrackService.addAudioTracks(['/m/One.wav'], addOptionsSpies());
    const [track] = await audioTrackDb.getAll();
    invoke.mockClear();
    const { getDatabase } = await import('@db/database');
    const db = await getDatabase();
    const execute = db.execute.bind(db);
    vi.spyOn(db, 'execute').mockImplementation((query, bindValues) =>
      query.startsWith('DELETE FROM audio_tracks')
        ? Promise.reject(new Error('Injected failure: track row delete'))
        : execute(query, bindValues),
    );

    await expect(
      audioTrackService.deleteAudioTrack(track.id),
    ).rejects.toMatchObject({ name: 'AudioTrackDeleteError' });

    expect((await audioTrackDb.getAll()).map((row) => row.id)).toEqual([
      track.id,
    ]);
    expect(deletedFileIds()).toEqual([]);
    expect(await systemDb.getPendingAudioTrackIds()).toEqual([]);
  });

  it('removes the copied file and the record when the row cannot be inserted, and the next start finds nothing left', async () => {
    const { audioTrackService, audioTrackDb, systemDb } = await load();
    const { getDatabase } = await import('@db/database');
    const db = await getDatabase();
    const execute = db.execute.bind(db);
    vi.spyOn(db, 'execute').mockImplementation((query, bindValues) =>
      query.startsWith('INSERT INTO audio_tracks')
        ? Promise.reject(new Error('Injected failure: track row insert'))
        : execute(query, bindValues),
    );

    const failures = await audioTrackService.addAudioTracks(
      ['/m/Song.wav'],
      addOptionsSpies(),
    );

    expect(failures).toEqual([{ fileName: 'Song.wav', reason: 'failed' }]);
    expect(await audioTrackDb.getAll()).toEqual([]);
    expect(deletedFileIds()).toHaveLength(1);
    expect(await systemDb.getPendingAudioTrackIds()).toEqual([]);
  });
});

describe('adding tracks into a playlist against the database', () => {
  const loadWithPlaylist = async () => {
    const loaded = await load();
    const playlistService = await import('@services/playlistService');
    const playlistId = await playlistService.createPlaylist();
    const listedNames = async () => {
      const [playlist] = await playlistService.getPlaylists();
      const tracks = await loaded.audioTrackDb.getAll();
      return playlist.trackIds.map(
        (trackId) => tracks.find(({ id }) => id === trackId)?.name ?? null,
      );
    };
    return { ...loaded, playlistService, playlistId, listedNames };
  };

  it('appends several files in natural name order, whatever order they were picked in', async () => {
    const { audioTrackService, playlistId, listedNames } =
      await loadWithPlaylist();

    const failures = await audioTrackService.addAudioTracks(
      ['/m/Track 10.wav', '/m/Track 2.wav'],
      addOptionsSpies(playlistId),
    );

    expect(failures).toEqual([]);
    expect(await listedNames()).toEqual(['Track 2', 'Track 10']);
  });

  it('adds the saved track of a file already in the library without copying it again, and names a file already in the playlist', async () => {
    const {
      audioTrackService,
      audioTrackDb,
      playlistService,
      playlistId,
      listedNames,
    } = await loadWithPlaylist();
    const targetId = await playlistService.createPlaylist();
    await audioTrackService.addAudioTracks(
      ['/m/Song.wav'],
      addOptionsSpies(playlistId),
    );

    const added = await audioTrackService.addAudioTracks(
      ['/m/Song.wav'],
      addOptionsSpies(targetId),
    );
    const again = await audioTrackService.addAudioTracks(
      ['/m/Song.wav'],
      addOptionsSpies(targetId),
    );

    expect(added).toEqual([]);
    expect(again).toEqual([{ fileName: 'Song.wav', reason: 'in-playlist' }]);
    expect(await listedNames()).toEqual(['Song']);
    expect(await audioTrackDb.getAll()).toHaveLength(1);
  });

  it('reports a saved track to the screen only when a playlist takes it, not when the playlist already holds it', async () => {
    const { audioTrackService, playlistId } = await loadWithPlaylist();
    await audioTrackService.addAudioTracks(['/m/Saved.wav'], addOptionsSpies());
    const reported = addOptionsSpies(playlistId);

    await audioTrackService.addAudioTracks(['/m/Saved.wav'], reported);
    expect(reported.onTrackSaved).toHaveBeenCalledTimes(1);
    await audioTrackService.addAudioTracks(['/m/Saved.wav'], reported);

    expect(reported.onTrackSaved).toHaveBeenCalledTimes(1);
  });

  it('keeps the tracks in the library, and reports no failure, when the playlist is gone', async () => {
    const { audioTrackService, audioTrackDb, playlistService, playlistId } =
      await loadWithPlaylist();
    await audioTrackService.addAudioTracks(['/m/Saved.wav'], addOptionsSpies());
    await playlistService.deletePlaylist(playlistId);

    const failures = await audioTrackService.addAudioTracks(
      ['/m/Saved.wav', '/m/Song.wav'],
      addOptionsSpies(playlistId),
    );

    expect(failures).toEqual([]);
    expect(await audioTrackDb.getAll()).toHaveLength(2);
  });
});
