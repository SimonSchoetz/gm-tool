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

describe('create', () => {
  beforeEach(() => {
    vi.resetModules();
  });

  it('appends after the last track of that playlist, so tracks keep the order they were added in', async () => {
    const { create } = await import('../create');
    await seedPlaylist('list', 0);
    await seedPlaylist('other', 1);
    await seedTrack('b');
    await seedTrack('a');

    await create('other', 'b');
    await create('list', 'b');
    await create('list', 'a');

    expect(await readMembers('list')).toEqual(['b', 'a']);
  });

  it('keeps a track once and in its place when it is added again', async () => {
    const { create } = await import('../create');
    await seedPlaylist('list', 0);
    await seedTrack('a');
    await seedTrack('b');
    await create('list', 'a');
    await create('list', 'b');

    await create('list', 'a');

    expect(await readMembers('list')).toEqual(['a', 'b']);
  });

  it('does nothing when the playlist is gone, so an upload into a deleted playlist does not fail', async () => {
    const { create } = await import('../create');
    await seedTrack('a');

    await expect(create('gone', 'a')).resolves.toBeUndefined();

    expect(await readMembers('gone')).toEqual([]);
  });
});
