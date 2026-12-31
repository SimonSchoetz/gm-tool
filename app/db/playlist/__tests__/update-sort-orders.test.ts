// @vitest-environment node
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { seedPlaylist } from '@db/__tests__/support/playlistRows';

vi.mock('@tauri-apps/plugin-sql', async () => {
  const { openTestDatabase } =
    await import('@db/__tests__/support/sqlite-test-database');
  return { default: { load: () => Promise.resolve(openTestDatabase()) } };
});

describe('updateSortOrders', () => {
  beforeEach(() => {
    vi.resetModules();
  });

  it('stores the order passed, which getAll then returns', async () => {
    const { updateSortOrders } = await import('../update-sort-orders');
    const { getAll } = await import('../get-all');
    await seedPlaylist('a', 0);
    await seedPlaylist('b', 1);
    await seedPlaylist('left-out', 2);

    await updateSortOrders([
      { id: 'b', sort_order: 0 },
      { id: 'a', sort_order: 1 },
    ]);

    expect(
      (await getAll()).map(({ id, sort_order }) => [id, sort_order]),
    ).toEqual([
      ['b', 0],
      ['a', 1],
      ['left-out', 2],
    ]);
  });

  it('writes nothing for no entries, as reordering an empty column asks', async () => {
    const { updateSortOrders } = await import('../update-sort-orders');

    await expect(updateSortOrders([])).resolves.toBeUndefined();
  });

  it('refuses an entry without an id before writing any', async () => {
    const { updateSortOrders } = await import('../update-sort-orders');
    const { getAll } = await import('../get-all');
    await seedPlaylist('a', 0);

    await expect(
      updateSortOrders([
        { id: 'a', sort_order: 5 },
        { id: ' ', sort_order: 6 },
      ]),
    ).rejects.toThrow();

    expect((await getAll()).map(({ sort_order }) => sort_order)).toEqual([0]);
  });
});
