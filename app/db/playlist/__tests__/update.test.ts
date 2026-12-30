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

describe('update', () => {
  beforeEach(() => {
    vi.resetModules();
  });

  it('changes only the playlist of the id passed', async () => {
    const { update } = await import('../update');
    await seedPlaylist('renamed', 0);
    await seedPlaylist('kept', 1);

    await update('renamed', { name: 'Combat' });

    expect((await readPlaylists()).map(({ name }) => name)).toEqual([
      'Combat',
      'kept',
    ]);
  });
});
