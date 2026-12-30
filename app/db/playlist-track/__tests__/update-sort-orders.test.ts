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

describe('updateSortOrders', () => {
  beforeEach(() => {
    vi.resetModules();
  });

  it('stores the play order passed', async () => {
    const { create } = await import('../create');
    const { updateSortOrders } = await import('../update-sort-orders');
    const { getAll } = await import('../get-all');
    await seedPlaylist('list', 0);
    await seedTrack('a');
    await seedTrack('b');
    await create('list', 'a');
    await create('list', 'b');
    const [first, second] = await getAll();

    await updateSortOrders([
      { id: second.id, sort_order: 0 },
      { id: first.id, sort_order: 1 },
    ]);

    expect(await readMembers('list')).toEqual(['b', 'a']);
    expect((await getAll()).map(({ track_id }) => track_id)).toEqual([
      'b',
      'a',
    ]);
  });
});

describe('updateSortOrders input', () => {
  beforeEach(() => {
    vi.resetModules();
  });

  it('writes nothing for no entries, as reordering an empty playlist asks', async () => {
    const { updateSortOrders } = await import('../update-sort-orders');

    await expect(updateSortOrders([])).resolves.toBeUndefined();
  });

  it('refuses an entry without an id before writing any', async () => {
    const { create } = await import('../create');
    const { updateSortOrders } = await import('../update-sort-orders');
    const { getAll } = await import('../get-all');
    await seedPlaylist('list', 0);
    await seedTrack('a');
    await create('list', 'a');
    const [row] = await getAll();

    await expect(
      updateSortOrders([
        { id: row.id, sort_order: 5 },
        { id: ' ', sort_order: 6 },
      ]),
    ).rejects.toThrow();

    expect((await getAll()).map(({ sort_order }) => sort_order)).toEqual([0]);
  });
});
