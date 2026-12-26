// @vitest-environment node
import { describe, it, expect, beforeEach, vi } from 'vitest';

vi.mock('@tauri-apps/plugin-sql', async () => {
  const { openTestDatabase } =
    await import('@db/__tests__/support/sqlite-test-database');
  return { default: { load: () => Promise.resolve(openTestDatabase()) } };
});

describe('pending audio track ids', () => {
  beforeEach(() => {
    vi.resetModules();
  });

  it('keeps the ids of audio tracks and of images apart, each list under its own key', async () => {
    const { addPendingAudioTrackIds, getPendingAudioTrackIds } =
      await import('../pending-audio-track-ids');
    const { addPendingImageIds, getPendingImageIds } =
      await import('../pending-image-ids');

    await addPendingAudioTrackIds(['track-a', 'track-b']);
    await addPendingImageIds(['image-a']);

    expect((await getPendingAudioTrackIds()).sort()).toEqual([
      'track-a',
      'track-b',
    ]);
    expect(await getPendingImageIds()).toEqual(['image-a']);
  });

  it('drops only the audio track ids removed, and holds none on a fresh database', async () => {
    const {
      addPendingAudioTrackIds,
      removePendingAudioTrackIds,
      getPendingAudioTrackIds,
    } = await import('../pending-audio-track-ids');

    expect(await getPendingAudioTrackIds()).toEqual([]);

    await addPendingAudioTrackIds(['a', 'b']);
    await removePendingAudioTrackIds(['a']);

    expect(await getPendingAudioTrackIds()).toEqual(['b']);
  });
});
