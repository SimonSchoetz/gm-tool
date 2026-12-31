// @vitest-environment node
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { seedPlaylist } from '@db/__tests__/support/playlistRows';

vi.mock('@tauri-apps/plugin-sql', async () => {
  const { openTestDatabase } =
    await import('@db/__tests__/support/sqlite-test-database');
  return { default: { load: () => Promise.resolve(openTestDatabase()) } };
});

describe('updatePlace', () => {
  beforeEach(() => {
    vi.resetModules();
  });

  it('keeps the place of the playlist of the id passed only, without marking it edited', async () => {
    const { updatePlace } = await import('../update-place');
    const { getAll } = await import('../get-all');
    await seedPlaylist('played', 0);
    await seedPlaylist('other', 1);
    const [before] = await getAll();

    await updatePlace('played', 'track-1', 72500);

    const [played, other] = await getAll();
    expect(played).toEqual({
      ...before,
      resume_track_id: 'track-1',
      resume_position_ms: 72500,
    });
    expect(other.resume_track_id).toBeNull();
  });
});
