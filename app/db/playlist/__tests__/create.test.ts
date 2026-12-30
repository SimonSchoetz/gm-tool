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

describe('create', () => {
  beforeEach(() => {
    vi.resetModules();
  });

  it('places each new playlist after the last one, so it does not jump into the order the user made', async () => {
    const { create } = await import('../create');
    await seedPlaylist('old', 4);

    const first = await create();
    const second = await create();

    expect((await readPlaylists()).map(({ id }) => id)).toEqual([
      'old',
      first,
      second,
    ]);
  });
});
