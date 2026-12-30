// @vitest-environment node
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { audioProgressSpies } from './support/audioProgressSpies';
import { answerHostCommand } from './support/hostCommands';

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

beforeEach(() => {
  vi.resetModules();
  invoke.mockReset().mockImplementation(answerHostCommand);
});

const seedTwoPlaylists = async () => {
  const playlistService = await import('@services/playlistService');
  const audioTrackService = await import('@services/audioTrackService');
  await audioTrackService.addAudioTracks(
    ['/m/a.wav', '/m/b.wav', '/m/c.wav', '/m/d.wav'],
    audioProgressSpies(),
  );
  const tracks = await audioTrackService.getAudioTracks();
  const idOf = (name: string) =>
    tracks.find((track) => track.name === name)?.id ?? '';
  const [a, b, c, d] = ['a', 'b', 'c', 'd'].map(idOf);

  const first = await playlistService.createPlaylist();
  const second = await playlistService.createPlaylist();
  await playlistService.addTracksToPlaylist(first, [b, a]);
  await playlistService.addTracksToPlaylist(second, [c]);
  const trackNames = async () =>
    (await playlistService.getPlaylists()).map((playlist) =>
      playlist.trackIds.map(
        (trackId) => tracks.find(({ id }) => id === trackId)?.name ?? null,
      ),
    );
  return { playlistService, first, second, trackNames, a, b, d };
};

describe('playlist tracks against the database', () => {
  it('lists each playlist with its own tracks in the order added', async () => {
    const { trackNames } = await seedTwoPlaylists();

    expect(await trackNames()).toEqual([['b', 'a'], ['c']]);
  });

  it('stores a new play order for one playlist only', async () => {
    const { playlistService, first, trackNames, a, b } =
      await seedTwoPlaylists();

    await playlistService.reorderPlaylistTracks(first, [a, b]);

    expect(await trackNames()).toEqual([['a', 'b'], ['c']]);
  });

  it('keeps a track appended after the order was made behind the reordered ones', async () => {
    const { playlistService, first, trackNames, a, b, d } =
      await seedTwoPlaylists();
    await playlistService.addTracksToPlaylist(first, [d]);

    await playlistService.reorderPlaylistTracks(first, [a, b]);

    expect(await trackNames()).toEqual([['a', 'b', 'd'], ['c']]);
  });

  it('removes a track from one playlist and keeps it in the other', async () => {
    const { playlistService, first, second, trackNames, a } =
      await seedTwoPlaylists();
    await playlistService.addTracksToPlaylist(second, [a]);

    await playlistService.removeTrackFromPlaylist(first, a);

    expect(await trackNames()).toEqual([['b'], ['c', 'a']]);
  });
});
