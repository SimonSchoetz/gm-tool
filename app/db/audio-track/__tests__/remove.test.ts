// @vitest-environment node
import { describe, it, expect, beforeEach, vi } from 'vitest';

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

const seed = async (id: string) => {
  const { getDatabase } = await import('@db/database');
  await (
    await getDatabase()
  ).execute(
    'INSERT INTO audio_tracks (id, name, file_extension, original_filename, file_size, created_at, updated_at) VALUES ($1, $1, $2, $3, 1, $4, $4)',
    [id, 'wav', `${id}.wav`, '2026-01-10T09:00:00.000Z'],
  );
};

const readIds = async () => {
  const { getDatabase } = await import('@db/database');
  const db = await getDatabase();
  const rows = await db.select<{ id: string }[]>(
    'SELECT id FROM audio_tracks ORDER BY id',
  );
  return rows.map((row) => row.id);
};

describe('remove', () => {
  beforeEach(() => {
    vi.resetModules();
    invoke.mockReset().mockResolvedValue(undefined);
  });

  it('deletes the row of the id passed, keeps the other rows, and touches no file', async () => {
    const { remove } = await import('../remove');
    await seed('keep');
    await seed('gone');

    await remove('gone');

    expect(await readIds()).toEqual(['keep']);
    expect(invoke).not.toHaveBeenCalled();
  });
});
