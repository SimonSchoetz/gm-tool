// @vitest-environment node
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { AUDIO_FILE_EXTENSIONS } from '@domain';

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

const seed = async (id: string, createdAt: string) => {
  const { getDatabase } = await import('@db/database');
  await (
    await getDatabase()
  ).execute(
    'INSERT INTO audio_tracks (id, name, file_extension, original_filename, file_size, created_at, updated_at) VALUES ($1, $1, $2, $3, 1, $4, $4)',
    [id, 'wav', `${id}.wav`, createdAt],
  );
};

describe('audio track reads and file removal', () => {
  beforeEach(() => {
    vi.resetModules();
    invoke.mockReset().mockResolvedValue(undefined);
  });

  it('gets the track whose id is passed among several, and null for an id with no track', async () => {
    const { get } = await import('../get');
    await seed('first', '2026-01-10T09:00:00.000Z');
    await seed('second', '2026-01-10T09:00:00.000Z');

    expect((await get('second'))?.id).toBe('second');
    expect(await get('missing')).toBeNull();
  });

  it('lists the tracks by creation time and then by id', async () => {
    const { getAll } = await import('../get-all');
    await seed('b', '2026-01-11T09:00:00.000Z');
    await seed('z', '2026-01-10T09:00:00.000Z');
    await seed('a', '2026-01-11T09:00:00.000Z');

    expect((await getAll()).map((track) => track.id)).toEqual(['z', 'a', 'b']);
  });

  it('deletes the file of an id under every audio extension, and nothing else', async () => {
    const { removeFiles } = await import('../remove-files');

    await removeFiles('track-id');

    expect(invoke.mock.calls).toEqual(
      AUDIO_FILE_EXTENSIONS.map((extension) => [
        'delete_audio',
        { id: 'track-id', extension },
      ]),
    );
  });
});
