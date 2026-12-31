// @vitest-environment node
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { seedPlaylist } from '@db/__tests__/support/playlistRows';
import {
  readMembers,
  seedTrack,
} from '@db/__tests__/support/playlistTrackRows';

vi.mock('@tauri-apps/plugin-sql', async () => {
  const { openTestDatabase } =
    await import('@db/__tests__/support/sqlite-test-database');
  return { default: { load: () => Promise.resolve(openTestDatabase()) } };
});

const addAll = async (playlistId: string, trackIds: string[]) => {
  const { create } = await import('../create');
  for (const trackId of trackIds) {
    await create(playlistId, trackId);
  }
};

const resumeOn = async (playlistId: string, trackId: string) => {
  const { getDatabase } = await import('@db/database');
  await (
    await getDatabase()
  ).execute(
    'UPDATE playlists SET resume_track_id = $1, resume_position_ms = 4000 WHERE id = $2',
    [trackId, playlistId],
  );
};

const readPlaces = async () => {
  const { getDatabase } = await import('@db/database');
  const db = await getDatabase();
  return db.select<
    {
      id: string;
      resume_track_id: string | null;
      resume_position_ms: number;
    }[]
  >(
    'SELECT id, resume_track_id, resume_position_ms FROM playlists ORDER BY id',
  );
};

const seedTwoPlaylists = async () => {
  await seedPlaylist('list', 0);
  await seedPlaylist('other', 1);
  for (const trackId of ['a', 'b', 'c']) {
    await seedTrack(trackId);
  }
  await addAll('list', ['a', 'b', 'c']);
  await addAll('other', ['a', 'b', 'c']);
};

describe('remove', () => {
  beforeEach(() => {
    vi.resetModules();
  });

  it('takes the track out of that playlist only', async () => {
    const { remove } = await import('../remove');
    await seedTwoPlaylists();

    await remove('list', 'b');

    expect(await readMembers('list')).toEqual(['a', 'c']);
    expect(await readMembers('other')).toEqual(['a', 'b', 'c']);
  });

  it('moves the resume place to the start of the track that followed the removed one, in that playlist only', async () => {
    const { remove } = await import('../remove');
    await seedTwoPlaylists();
    await resumeOn('list', 'b');
    await resumeOn('other', 'b');

    await remove('list', 'b');

    expect(await readPlaces()).toEqual([
      { id: 'list', resume_track_id: 'c', resume_position_ms: 0 },
      { id: 'other', resume_track_id: 'b', resume_position_ms: 4000 },
    ]);
  });

  it('leaves the resume place when another track is removed, and empties it when nothing followed', async () => {
    const { remove } = await import('../remove');
    await seedTwoPlaylists();
    await resumeOn('list', 'c');

    await remove('list', 'a');
    expect((await readPlaces())[0]).toEqual({
      id: 'list',
      resume_track_id: 'c',
      resume_position_ms: 4000,
    });

    await remove('list', 'c');
    expect((await readPlaces())[0]).toEqual({
      id: 'list',
      resume_track_id: null,
      resume_position_ms: 0,
    });
  });

  it('moves the resume place of every playlist when the track is deleted from the library', async () => {
    const { remove } = await import('@db/audio-track');
    await seedTwoPlaylists();
    await resumeOn('list', 'a');
    await resumeOn('other', 'a');

    await remove('a');

    expect(await readPlaces()).toEqual([
      { id: 'list', resume_track_id: 'b', resume_position_ms: 0 },
      { id: 'other', resume_track_id: 'b', resume_position_ms: 0 },
    ]);
    expect(await readMembers('list')).toEqual(['b', 'c']);
  });

  it('removes a deleted playlist with its memberships, keeping the tracks and the other playlist', async () => {
    const { remove } = await import('@db/playlist');
    await seedTwoPlaylists();
    await resumeOn('list', 'a');

    await remove('list');

    expect(await readMembers('list')).toEqual([]);
    expect(await readMembers('other')).toEqual(['a', 'b', 'c']);
  });
});
