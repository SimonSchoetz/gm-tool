// @vitest-environment node
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import type { AudioTrack } from '../types';

vi.mock('@tauri-apps/plugin-sql', async () => {
  const { openTestDatabase } =
    await import('@db/__tests__/support/sqlite-test-database');
  return { default: { load: () => Promise.resolve(openTestDatabase()) } };
});

const CREATED_AT = '2026-01-10T09:00:00.000Z';
const UPDATED_AT = '2026-01-11T09:00:00.000Z';

const seed = async (id: string) => {
  const { getDatabase } = await import('@db/database');
  await (
    await getDatabase()
  ).execute(
    'INSERT INTO audio_tracks (id, name, file_extension, original_filename, file_size, duration_ms, created_at, updated_at) VALUES ($1, $1, $2, $3, 1, 3000, $4, $4)',
    [id, 'wav', `${id}.wav`, CREATED_AT],
  );
};

const readTrack = async (id: string) => {
  const { getDatabase } = await import('@db/database');
  const db = await getDatabase();
  const rows = await db.select<AudioTrack[]>(
    'SELECT * FROM audio_tracks WHERE id = $1',
    [id],
  );
  return rows[0];
};

describe('update', () => {
  beforeEach(() => {
    vi.resetModules();
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(new Date(CREATED_AT));
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('writes the name and a new updated_at and leaves the other columns and the other track untouched', async () => {
    const { update } = await import('../update');
    await seed('target');
    await seed('other');
    const targetBefore = await readTrack('target');
    const otherBefore = await readTrack('other');
    vi.setSystemTime(new Date(UPDATED_AT));

    await update('target', { name: 'Renamed' });

    expect(await readTrack('target')).toEqual({
      ...targetBefore,
      name: 'Renamed',
      updated_at: UPDATED_AT,
    });
    expect(await readTrack('other')).toEqual(otherBefore);
  });

  it('stores an emptied name as the empty string', async () => {
    const { update } = await import('../update');
    await seed('target');

    await update('target', { name: '' });

    expect((await readTrack('target')).name).toBe('');
  });
});
