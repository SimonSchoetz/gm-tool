// @vitest-environment node
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import type { AudioTrack } from '../types';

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

const NEW_ID = 'track-new';
const CREATED_AT = '2026-01-10T09:00:00.000Z';

const input = {
  filePath: '/music/Song.mp3',
  extension: 'mp3',
  originalFilename: 'Song.mp3',
  name: 'Song',
  fileSize: 5000,
  durationMs: 61000,
} as const;

const readTracks = async () => {
  const { getDatabase } = await import('@db/database');
  return (await getDatabase()).select<AudioTrack[]>(
    'SELECT * FROM audio_tracks',
  );
};

describe('create', () => {
  beforeEach(() => {
    vi.resetModules();
    invoke.mockReset().mockResolvedValue(undefined);
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(new Date(CREATED_AT));
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('copies the file under the id the caller gave and stores the row, with the length, returning that id', async () => {
    const { create } = await import('../create');

    const id = await create(input, NEW_ID);

    expect(id).toBe(NEW_ID);
    expect(invoke).toHaveBeenCalledTimes(1);
    expect(invoke).toHaveBeenCalledWith('save_audio', {
      sourcePath: '/music/Song.mp3',
      id: NEW_ID,
      extension: 'mp3',
    });
    expect(await readTracks()).toEqual([
      {
        id: NEW_ID,
        name: 'Song',
        file_extension: 'mp3',
        original_filename: 'Song.mp3',
        file_size: 5000,
        duration_ms: 61000,
        created_at: CREATED_AT,
        updated_at: CREATED_AT,
      },
    ]);
  });

  it('stores no length for a file whose length is unknown', async () => {
    const { create } = await import('../create');

    await create({ ...input, durationMs: null }, NEW_ID);

    expect((await readTracks())[0].duration_ms).toBeNull();
  });

  it('stores no row when the file cannot be copied', async () => {
    const { create } = await import('../create');
    invoke.mockRejectedValue(new Error('disk full'));

    await expect(create(input, NEW_ID)).rejects.toThrow(/^disk full$/);

    expect(await readTracks()).toEqual([]);
  });
});
