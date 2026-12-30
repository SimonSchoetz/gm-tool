// @vitest-environment node
import { describe, it, expect, beforeEach, vi } from 'vitest';
import {
  readPlaylists,
  seedPlaylist,
} from '@db/__tests__/support/playlistRows';

vi.mock('@tauri-apps/plugin-sql', async () => {
  const { openTestDatabase } =
    await import('@db/__tests__/support/sqlite-test-database');
  return { default: { load: () => Promise.resolve(openTestDatabase()) } };
});

describe('remove', () => {
  beforeEach(() => {
    vi.resetModules();
  });

  it('deletes the playlist of the id passed and keeps the others', async () => {
    const { remove } = await import('../remove');
    await seedPlaylist('gone', 0);
    await seedPlaylist('kept', 1);

    await remove('gone');

    expect((await readPlaylists()).map(({ id }) => id)).toEqual(['kept']);
  });
});
