import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { AudioTrack } from '@db/audio-track';
import type { PlayablePlaylist, PlaylistPlace } from '@domain/playlists';
import { buildPlaylist } from '@/__tests__/support/buildPlaylist';
import { stubMediaElement } from '@/__tests__/support/stubMediaElement';
import { createAudioPlayer, type AudioPlayer } from '../createAudioPlayer';
import { fakeFadeClock } from './support/fakeFadeClock';

const LIBRARY: Pick<AudioTrack, 'id' | 'file_extension'>[] = [
  { id: 'a', file_extension: 'mp3' },
  { id: 'b', file_extension: 'wav' },
  { id: 'c', file_extension: 'ogg' },
];

const fetchUrl = vi.fn<(id: string, extension: string) => Promise<string>>();

let media: ReturnType<typeof stubMediaElement>;
let fade: ReturnType<typeof fakeFadeClock>;

const settle = () => new Promise((resolve) => setTimeout(resolve, 0));

const createLoadedPlayer = async (id: string) => {
  const player = createAudioPlayer(fetchUrl, fade.clock);
  player.setLibrary(LIBRARY);
  player.pressTrack(id);
  await settle();
  return player;
};

const loadedSource = () => media.element().getAttribute('src');

beforeEach(() => {
  media = stubMediaElement();
  fade = fakeFadeClock();
  fetchUrl
    .mockReset()
    .mockImplementation((id, extension) =>
      Promise.resolve(`asset://${id}.${extension}`),
    );
});

describe('createAudioPlayer', () => {
  it('plays a pressed track from its file, and a second press pauses and resumes it without loading it again', async () => {
    const player = await createLoadedPlayer('b');

    expect(loadedSource()).toBe('asset://b.wav');
    expect(media.element().paused).toBe(false);
    media.element().currentTime = 5;

    player.pressTrack('b');
    expect(player.getState().isPlaying).toBe(false);
    expect(media.element().paused).toBe(true);

    player.toggle();
    expect(player.getState().isPlaying).toBe(true);
    expect(media.element().paused).toBe(false);
    expect(media.element().currentTime).toBe(5);
    expect(fetchUrl).toHaveBeenCalledOnce();
  });

  it('drops the file of a load that another press replaced', async () => {
    const releases: ((url: string) => void)[] = [];
    fetchUrl.mockImplementation(
      () => new Promise((resolve) => releases.push(resolve)),
    );
    const player = createAudioPlayer(fetchUrl, fade.clock);
    player.setLibrary(LIBRARY);

    player.pressTrack('a');
    player.pressTrack('b');
    releases[1]('asset://b.wav');
    releases[0]('asset://a.mp3');
    await settle();

    expect(player.getState().loadedTrackId).toBe('b');
    expect(loadedSource()).toBe('asset://b.wav');
  });

  it('stays paused when paused while the file is still being fetched', async () => {
    const player = createAudioPlayer(fetchUrl, fade.clock);
    player.setLibrary(LIBRARY);

    player.pressTrack('a');
    player.toggle();
    await settle();

    expect(loadedSource()).toBe('asset://a.mp3');
    expect(media.play).not.toHaveBeenCalled();
    expect(player.getState().isPlaying).toBe(false);
  });

  it('goes on to the next track in library order at the end, once, and after the last stops at its start with it loaded', async () => {
    const player = await createLoadedPlayer('b');

    media.finish();
    media.element().dispatchEvent(new Event('ended'));
    await settle();

    expect(player.getState()).toMatchObject({
      loadedTrackId: 'c',
      isPlaying: true,
    });
    expect(loadedSource()).toBe('asset://c.ogg');

    media.element().currentTime = 9;
    media.finish();
    await settle();

    expect(player.getState()).toMatchObject({
      loadedTrackId: 'c',
      isPlaying: false,
    });
    expect(media.element().currentTime).toBe(0);
    expect(fetchUrl).toHaveBeenCalledTimes(2);
  });

  it('goes on at the end of a file that reports no end event', async () => {
    const player = await createLoadedPlayer('a');

    media.finishSilently();
    await settle();

    expect(player.getState().loadedTrackId).toBe('b');
    expect(loadedSource()).toBe('asset://b.wav');
  });

  it('keeps a track that cannot be played loaded and stopped, skips nothing, and tries it again on the next press', async () => {
    const player = await createLoadedPlayer('a');

    media.fail();

    expect(player.getState()).toMatchObject({
      loadedTrackId: 'a',
      isPlaying: false,
      hasFailed: true,
    });
    expect(fetchUrl).toHaveBeenCalledOnce();

    player.pressTrack('a');
    await settle();

    expect(player.getState()).toMatchObject({
      isPlaying: true,
      hasFailed: false,
    });
    expect(fetchUrl).toHaveBeenCalledTimes(2);
  });

  it('reports a failure of a paused track', async () => {
    const player = await createLoadedPlayer('a');
    player.toggle();

    media.fail();

    expect(player.getState().hasFailed).toBe(true);
  });

  it('marks a track failed when its file URL cannot be fetched', async () => {
    fetchUrl.mockRejectedValue(new Error('no such file'));

    const player = await createLoadedPlayer('a');

    expect(player.getState()).toMatchObject({
      loadedTrackId: 'a',
      isPlaying: false,
      hasFailed: true,
    });
  });

  it('follows the element when playing is refused, or paused or resumed from outside the app', async () => {
    media.play.mockRejectedValueOnce(new Error('NotAllowedError'));
    const player = await createLoadedPlayer('a');

    expect(player.getState()).toMatchObject({
      isPlaying: false,
      hasFailed: false,
    });

    await media.element().play();
    expect(player.getState().isPlaying).toBe(true);
    media.element().pause();
    expect(player.getState().isPlaying).toBe(false);
  });

  it('returns to nothing loaded and silent when the loaded track leaves the library, and keeps playing when another one does', async () => {
    const player = await createLoadedPlayer('b');

    player.setLibrary([LIBRARY[1], LIBRARY[2]]);
    expect(player.getState()).toMatchObject({
      loadedTrackId: 'b',
      isPlaying: true,
    });
    expect(media.element().paused).toBe(false);

    player.setLibrary([LIBRARY[2]]);
    expect(player.getState()).toMatchObject({
      loadedTrackId: null,
      isPlaying: false,
      hasFailed: false,
    });
    expect(media.element().paused).toBe(true);
    expect(loadedSource()).toBeNull();
  });

  it('keeps volume, mute, shuffle and repeat when the loaded track leaves the library', async () => {
    const player = await createLoadedPlayer('b');
    player.setVolume(0.5);
    player.toggleMute();
    player.toggleShuffle();
    player.cycleRepeat();

    player.setLibrary([LIBRARY[2]]);

    expect(player.getState()).toMatchObject({
      loadedTrackId: null,
      volume: 0.5,
      isMuted: true,
      isShuffled: true,
      repeat: 'all',
    });
  });

  it('never gives a removed track’s late answer to a track loaded after it', async () => {
    const releases: ((url: string) => void)[] = [];
    fetchUrl.mockImplementation(
      () => new Promise((resolve) => releases.push(resolve)),
    );
    const player = createAudioPlayer(fetchUrl, fade.clock);
    player.setLibrary(LIBRARY);
    player.pressTrack('a');
    player.setLibrary([LIBRARY[1]]);
    player.pressTrack('b');

    releases[0]('asset://a.mp3');
    await settle();

    expect(loadedSource()).toBeNull();
  });

  it('ignores the failure of a load that another press replaced, whether fetching or playing it failed', async () => {
    const rejections: ((cause: Error) => void)[] = [];
    fetchUrl.mockImplementationOnce(
      () => new Promise((_resolve, reject) => rejections.push(reject)),
    );
    media.play.mockImplementationOnce(
      () => new Promise((_resolve, reject) => rejections.push(reject)),
    );
    const player = createAudioPlayer(fetchUrl, fade.clock);
    player.setLibrary(LIBRARY);

    player.pressTrack('a');
    player.pressTrack('b');
    await settle();
    fetchUrl.mockImplementationOnce(() => new Promise(() => null));
    player.pressTrack('c');
    for (const reject of rejections) reject(new Error('aborted'));
    await settle();

    expect(player.getState()).toMatchObject({
      loadedTrackId: 'c',
      isPlaying: true,
      hasFailed: false,
    });
  });

  it('stays stopped when playing is refused after the track was reported unplayable', async () => {
    let refuse: (cause: Error) => void = () => null;
    media.play.mockImplementationOnce(
      () => new Promise((_resolve, reject) => (refuse = reject)),
    );
    const player = await createLoadedPlayer('a');

    player.toggle();
    player.toggle();
    media.fail();
    // A browser leaves `paused` false on a source it cannot play.
    Object.defineProperty(media.element(), 'paused', { get: () => false });
    refuse(new Error('NotSupportedError'));
    await settle();

    expect(player.getState()).toMatchObject({
      isPlaying: false,
      hasFailed: true,
    });
  });

  it('does nothing for a toggle with nothing loaded or a press on a track the library lacks', () => {
    const player = createAudioPlayer(fetchUrl, fade.clock);
    player.setLibrary(LIBRARY);

    player.toggle();
    player.pressTrack('unknown');

    expect(player.getState()).toMatchObject({
      loadedTrackId: null,
      isPlaying: false,
      hasFailed: false,
    });
    expect(fetchUrl).not.toHaveBeenCalled();
  });

  it('plays once the file arrives after a pause and resume while it was being fetched', async () => {
    const player = createAudioPlayer(fetchUrl, fade.clock);
    player.setLibrary(LIBRARY);
    player.pressTrack('a');

    player.toggle();
    player.toggle();
    expect(media.play).not.toHaveBeenCalled();
    await settle();

    expect(media.play).toHaveBeenCalledOnce();
    expect(player.getState().isPlaying).toBe(true);
  });

  it('stops at the end of the last track also when the file reports no end event', async () => {
    const player = await createLoadedPlayer('c');

    media.finishSilently();

    expect(media.element().paused).toBe(true);
    expect(player.getState().isPlaying).toBe(false);
  });

  it('ignores reports that contradict the element or arrive without a file', async () => {
    const player = await createLoadedPlayer('a');

    media.element().dispatchEvent(new Event('pause'));
    expect(player.getState().isPlaying).toBe(true);

    player.toggle();
    media.element().dispatchEvent(new Event('play'));
    expect(player.getState().isPlaying).toBe(false);

    player.setLibrary([]);
    media.fail();
    expect(player.getState().hasFailed).toBe(false);
  });

  it('tells its subscribers once per change and not after they unsubscribed, keeping the state object while nothing changes', async () => {
    const player = await createLoadedPlayer('a');
    const listener = vi.fn();
    const unsubscribe = player.subscribe(listener);

    player.toggle();
    const paused = player.getState();
    player.setLibrary(LIBRARY);

    expect(listener).toHaveBeenCalledOnce();
    expect(player.getState()).toBe(paused);

    unsubscribe();
    player.toggle();
    expect(listener).toHaveBeenCalledOnce();
  });

  it('goes back to the start after more than 3 s or on the first track, else to the previous one, keeping the playing state', async () => {
    const player = await createLoadedPlayer('b');

    media.element().currentTime = 3.5;
    player.previous();
    expect(player.getState().loadedTrackId).toBe('b');
    expect(player.getPosition()).toBe(0);

    media.element().currentTime = 3;
    player.previous();
    await settle();
    expect(player.getState()).toMatchObject({
      loadedTrackId: 'a',
      isPlaying: true,
    });

    media.element().currentTime = 1;
    player.previous();
    expect(player.getState().loadedTrackId).toBe('a');
    expect(player.getPosition()).toBe(0);

    player.toggle();
    player.next();
    await settle();
    expect(player.getState()).toMatchObject({
      loadedTrackId: 'b',
      isPlaying: false,
    });
    expect(loadedSource()).toBe('asset://b.wav');
    expect(media.element().paused).toBe(true);
    expect(player.getPosition()).toBe(0);
  });

  it('stops at the start of the last track on next, and does nothing for previous or next with nothing loaded', async () => {
    const empty = createAudioPlayer(fetchUrl, fade.clock);
    empty.setLibrary(LIBRARY);
    empty.next();
    empty.previous();
    expect(fetchUrl).not.toHaveBeenCalled();

    const player = await createLoadedPlayer('c');
    media.element().currentTime = 2;
    player.next();

    expect(player.getState()).toMatchObject({
      loadedTrackId: 'c',
      isPlaying: false,
    });
    expect(media.element().paused).toBe(true);
    expect(player.getPosition()).toBe(0);
  });

  it('gives a previewed position in place of the played one without remembering it, and not for a track loaded meanwhile', async () => {
    const player = await createLoadedPlayer('a');
    const listener = vi.fn();
    player.subscribe(listener);
    media.element().currentTime = 20;
    media.element().dispatchEvent(new Event('timeupdate'));
    listener.mockClear();
    const remembered = player.getRemembered().position_ms;

    player.previewPosition(60);

    expect(listener).toHaveBeenCalled();
    expect(player.getPosition()).toBe(60);
    expect(player.getRemembered().position_ms).toBe(remembered);

    player.previewPosition(null);
    expect(player.getPosition()).toBe(20);
    player.previewPosition(60);

    player.pressTrack('b');
    await settle();
    expect(player.getPosition()).toBe(0);
  });

  it('jumps to the previewed position when it is committed, and not in a track loaded meanwhile', async () => {
    const player = await createLoadedPlayer('a');
    player.commitPreview();
    player.previewPosition(60);
    player.commitPreview();
    expect(media.element().currentTime).toBe(60);
    media.element().currentTime = 5;
    media.element().dispatchEvent(new Event('timeupdate'));
    expect(player.getPosition()).toBe(5);

    player.previewPosition(30);
    player.pressTrack('b');
    await settle();
    player.commitPreview();
    expect(media.element().currentTime).toBe(0);
  });

  it('holds a jump made before the file arrived and applies it then, and starts the next load at 0', async () => {
    const player = createAudioPlayer(fetchUrl, fade.clock);
    player.setLibrary(LIBRARY);
    player.pressTrack('a');

    player.seek(7);
    expect(player.getPosition()).toBe(7);
    await settle();
    expect(media.element().currentTime).toBe(7);

    player.next();
    expect(player.getPosition()).toBe(0);
    await settle();
    expect(media.element().currentTime).toBe(0);
  });

  it('reports the length only once the file gives one, and tells subscribers of time changes without changing the state', async () => {
    const player = await createLoadedPlayer('a');
    const state = player.getState();
    const listener = vi.fn();
    player.subscribe(listener);
    media.element().dispatchEvent(new Event('timeupdate'));
    expect(player.getDuration()).toBeNull();

    media.knowDuration(12);
    expect(player.getDuration()).toBe(12);
    media.element().currentTime = 4;
    media.element().dispatchEvent(new Event('timeupdate'));
    expect(player.getPosition()).toBe(4);
    player.seek(6);

    expect(player.getPosition()).toBe(6);
    expect(listener).toHaveBeenCalledTimes(4);
    expect(player.getState()).toBe(state);
  });

  it('gives the same position and length until it next tells its subscribers, however the element reads', async () => {
    const player = await createLoadedPlayer('a');
    let reads = 0;
    for (const property of ['currentTime', 'duration']) {
      Object.defineProperty(media.element(), property, {
        get: () => (reads += 1),
        set: () => null,
      });
    }
    media.element().dispatchEvent(new Event('timeupdate'));
    const position = player.getPosition();
    const duration = player.getDuration();

    expect(player.getPosition()).toBe(position);
    expect(player.getDuration()).toBe(duration);

    media.element().dispatchEvent(new Event('timeupdate'));
    expect(player.getPosition()).toBeGreaterThan(position);
  });

  it('tells its subscribers the new position when the same paused track is loaded again', async () => {
    const player = createAudioPlayer(fetchUrl, fade.clock);
    player.setLibrary([LIBRARY[0]]);
    player.cycleRepeat();
    player.pressTrack('a');
    await settle();
    player.toggle();
    media.element().currentTime = 4;
    media.element().dispatchEvent(new Event('timeupdate'));
    const listener = vi.fn();
    player.subscribe(listener);

    player.next();

    expect(player.getPosition()).toBe(0);
    expect(listener).toHaveBeenCalled();
  });

  it('keeps every track of a shuffled round to one play and goes back through what was played', async () => {
    vi.spyOn(Math, 'random').mockReturnValue(0);
    const player = await createLoadedPlayer('b');
    player.toggleShuffle();
    expect(player.getState().isShuffled).toBe(true);

    player.next();
    await settle();
    expect(player.getState().loadedTrackId).toBe('a');
    player.next();
    await settle();
    expect(player.getState().loadedTrackId).toBe('c');
    player.previous();
    await settle();
    expect(player.getState().loadedTrackId).toBe('a');
    player.next();
    await settle();
    player.next();
    expect(player.getState()).toMatchObject({
      loadedTrackId: 'c',
      isPlaying: false,
    });
  });

  it('counts a picked track into the shuffle history', async () => {
    const player = await createLoadedPlayer('b');
    player.toggleShuffle();

    player.pressTrack('c');
    await settle();
    player.previous();
    await settle();

    expect(player.getState().loadedTrackId).toBe('b');
  });

  it('starts the history with the first pick when shuffle was turned on with nothing loaded', async () => {
    const player = createAudioPlayer(fetchUrl, fade.clock);
    player.setLibrary(LIBRARY);
    player.toggleShuffle();
    player.pressTrack('b');
    await settle();

    player.previous();

    expect(player.getState().loadedTrackId).toBe('b');
  });

  it('goes on in library order from the loaded track once shuffle is off again', async () => {
    const player = await createLoadedPlayer('a');
    player.toggleShuffle();
    player.toggleShuffle();
    expect(player.getState().isShuffled).toBe(false);

    player.next();

    expect(player.getState().loadedTrackId).toBe('b');
  });

  it('forgets a removed track in the shuffle history', async () => {
    const player = await createLoadedPlayer('a');
    player.toggleShuffle();
    player.pressTrack('b');
    player.pressTrack('c');
    await settle();

    player.setLibrary([LIBRARY[0], LIBRARY[2]]);
    player.previous();

    expect(player.getState().loadedTrackId).toBe('a');
  });

  it('starts with shuffle and repeat off at full volume', () => {
    expect(createAudioPlayer(fetchUrl, fade.clock).getState()).toMatchObject({
      isShuffled: false,
      repeat: 'off',
      volume: 1,
      isMuted: false,
    });
  });

  it('steps repeat through off, all tracks, this track and off', () => {
    const player = createAudioPlayer(fetchUrl, fade.clock);
    const seen = [player.getState().repeat];

    for (let press = 0; press < 3; press += 1) {
      player.cycleRepeat();
      seen.push(player.getState().repeat);
    }

    expect(seen).toEqual(['off', 'all', 'one', 'off']);
  });

  it('starts over after the last track when all tracks repeat', async () => {
    const player = await createLoadedPlayer('c');
    player.cycleRepeat();

    media.finish();
    await settle();

    expect(player.getState()).toMatchObject({
      loadedTrackId: 'a',
      isPlaying: true,
    });
  });

  it('plays a repeated track again at its end, once, while next still moves and stops after the last', async () => {
    const player = await createLoadedPlayer('b');
    player.cycleRepeat();
    player.cycleRepeat();
    media.element().currentTime = 9;

    media.finish();
    media.element().dispatchEvent(new Event('ended'));

    expect(media.element().currentTime).toBe(0);
    expect(media.element().paused).toBe(false);
    expect(player.getState()).toMatchObject({
      loadedTrackId: 'b',
      isPlaying: true,
    });
    expect(fetchUrl).toHaveBeenCalledOnce();

    player.next();
    await settle();
    player.next();
    expect(player.getState()).toMatchObject({
      loadedTrackId: 'c',
      isPlaying: false,
    });
  });

  it('sets the volume and unmutes, and mutes without losing the volume', () => {
    const player = createAudioPlayer(fetchUrl, fade.clock);
    const element = () => media.element();
    player.setLibrary(LIBRARY);
    player.pressTrack('a');
    expect(player.getState()).toMatchObject({ volume: 1, isMuted: false });

    player.setVolume(0.4);
    player.toggleMute();
    expect(player.getState()).toMatchObject({ volume: 0.4, isMuted: true });
    expect(element().volume).toBe(0.4);
    expect(element().muted).toBe(true);

    player.setVolume(0.6);
    expect(player.getState()).toMatchObject({ volume: 0.6, isMuted: false });
    expect(element().muted).toBe(false);
    player.toggleMute();
    player.toggleMute();
    expect(element().muted).toBe(false);
  });

  const remembered = {
    volume: 0.3,
    muted: true,
    shuffle: true,
    repeat: 'one',
    track_id: 'b',
    playlist_id: null,
    position_ms: 7500,
  } as const;

  it('restores the stored track paused at its position, with shuffle history from it', async () => {
    const player = createAudioPlayer(fetchUrl, fade.clock);
    player.setLibrary(LIBRARY);

    player.restore(remembered);
    await settle();

    expect(player.getRemembered()).toEqual(remembered);
    expect(media.element().currentTime).toBe(7.5);
    expect(media.play).not.toHaveBeenCalled();
    player.next();
    await settle();
    player.previous();
    await settle();
    expect(player.getState().loadedTrackId).toBe('b');
  });

  it('loads nothing when the stored track is gone, and leaves a track the user loaded meanwhile', async () => {
    const gone = createAudioPlayer(fetchUrl, fade.clock);
    gone.setLibrary([LIBRARY[0]]);
    gone.restore(remembered);
    expect(gone.getState()).toMatchObject({
      loadedTrackId: null,
      volume: 0.3,
    });

    const player = await createLoadedPlayer('a');
    player.restore(remembered);

    expect(player.getState()).toMatchObject({
      loadedTrackId: 'a',
      isPlaying: true,
      isShuffled: true,
    });
  });

  it('remembers the position in steps while playing and exactly after a jump', async () => {
    const player = await createLoadedPlayer('a');
    media.element().currentTime = 8;
    expect(player.getRemembered().position_ms).toBe(6000);

    player.seek(7.25);
    expect(player.getRemembered().position_ms).toBe(7250);

    player.next();
    await settle();
    media.element().currentTime = 2;
    expect(player.getRemembered().position_ms).toBe(0);
  });

  it('pauses the sound when the app lets go of the player', async () => {
    const player = await createLoadedPlayer('a');

    player.stopSound();

    expect(media.element().paused).toBe(true);
  });
});

const playlist = (
  id: string,
  trackIds: string[],
  settings: Partial<PlayablePlaylist> = {},
): PlayablePlaylist =>
  buildPlaylist({
    id,
    trackIds,
    comes_in: 'full',
    between_tracks: 'none',
    ...settings,
  });

const createPlaylistPlayer = (...playlists: PlayablePlaylist[]) => {
  const player = createAudioPlayer(fetchUrl, fade.clock);
  const places = vi.fn<(id: string, place: PlaylistPlace | null) => void>();
  player.subscribePlace(places);
  player.setLibrary(LIBRARY);
  player.setPlaylists(playlists);
  return { player, places };
};

describe('createAudioPlayer with playlists', () => {
  it('starts a playlist where it stopped, with its own shuffle and repeat', async () => {
    const { player } = createPlaylistPlayer(
      playlist('combat', ['a', 'b'], {
        shuffle: 1,
        repeat_mode: 'one',
        resume_track_id: 'b',
        resume_position_ms: 4000,
      }),
    );

    player.startPlaylist('combat');
    await settle();

    expect(player.getState()).toMatchObject({
      playlistId: 'combat',
      loadedTrackId: 'b',
      isPlaying: true,
      isShuffled: true,
      repeat: 'one',
    });
    expect(media.element().currentTime).toBe(4);
  });

  it('changes nothing on a press of the playlist that plays, and starts a paused one again by its settings', async () => {
    const { player } = createPlaylistPlayer(
      playlist('combat', ['a', 'b'], { starts_with: 'first' }),
    );
    player.startPlaylist('combat');
    player.next();
    await settle();

    player.startPlaylist('combat');
    expect(player.getState().loadedTrackId).toBe('b');

    player.toggle();
    player.startPlaylist('combat');
    expect(player.getState()).toMatchObject({
      loadedTrackId: 'a',
      isPlaying: true,
    });
  });

  it('ignores a playlist without tracks', () => {
    const { player } = createPlaylistPlayer(playlist('empty', []));

    player.startPlaylist('empty');

    expect(player.getState()).toMatchObject({
      playlistId: null,
      loadedTrackId: null,
    });
  });

  it('comes back to the exact place a playlist was left at', async () => {
    const { player, places } = createPlaylistPlayer(
      playlist('calm', ['a', 'b']),
      playlist('combat', ['c']),
    );
    player.startPlaylist('calm');
    await settle();
    media.element().currentTime = 7.25;
    player.startPlaylist('combat');
    expect(places).toHaveBeenCalledWith('calm', {
      trackId: 'a',
      seconds: 7.25,
    });

    player.startPlaylist('calm');
    await settle();
    expect(media.element().currentTime).toBe(7.25);
  });

  it('goes back to its first track once it ran to its end', async () => {
    const { player, places } = createPlaylistPlayer(
      playlist('once', ['a', 'b'], { repeat_mode: 'off' }),
    );
    player.pressPlaylistTrack('once', 'b');
    await settle();

    media.finish();

    expect(places).toHaveBeenLastCalledWith('once', null);
    player.startPlaylist('once');
    expect(player.getState().loadedTrackId).toBe('a');
  });

  it('leaves the playlist for the library, keeping shuffle and repeat', () => {
    const { player } = createPlaylistPlayer(
      playlist('calm', ['b'], { shuffle: 1 }),
    );
    player.startPlaylist('calm');

    player.pressTrack('a');

    expect(player.getState()).toMatchObject({
      playlistId: null,
      loadedTrackId: 'a',
      isShuffled: true,
      repeat: 'all',
    });
  });

  it('pauses and resumes the loaded track of the running playlist, and moves to another of it without resetting repeat', () => {
    const { player } = createPlaylistPlayer(playlist('calm', ['a', 'b']));
    player.pressPlaylistTrack('calm', 'a');
    player.cycleRepeat();

    player.pressPlaylistTrack('calm', 'a');
    expect(player.getState().isPlaying).toBe(false);
    player.pressPlaylistTrack('calm', 'b');

    expect(player.getState()).toMatchObject({
      loadedTrackId: 'b',
      isPlaying: true,
      repeat: 'one',
    });
  });

  it('plays a removed track to its end despite repeat this track, then the one that followed it', async () => {
    const calm = playlist('calm', ['a', 'b', 'c'], { repeat_mode: 'one' });
    const { player, places } = createPlaylistPlayer(calm);
    player.pressPlaylistTrack('calm', 'b');
    await settle();

    player.setPlaylists([{ ...calm, trackIds: ['c', 'a'] }]);

    expect(player.getState()).toMatchObject({
      loadedTrackId: 'b',
      isPlaying: true,
    });
    expect(places).toHaveBeenLastCalledWith('calm', {
      trackId: 'c',
      seconds: 0,
    });
    media.finish();
    expect(player.getState().loadedTrackId).toBe('c');
  });

  it('stops after a removed track when its playlist is empty, also with repeat all', async () => {
    const calm = playlist('calm', ['a']);
    const { player } = createPlaylistPlayer(calm);
    player.startPlaylist('calm');
    await settle();

    player.setPlaylists([{ ...calm, trackIds: [] }]);
    media.finish();
    player.next();
    player.next();

    expect(player.getState()).toMatchObject({
      loadedTrackId: 'a',
      isPlaying: false,
    });
    player.pressTrack('b');
    player.next();
    expect(player.getState().loadedTrackId).toBe('c');
  });

  it('empties the bar when the running playlist is deleted, keeping no place for it', async () => {
    const { player, places } = createPlaylistPlayer(playlist('calm', ['a']));
    player.startPlaylist('calm');
    await settle();
    places.mockClear();

    player.setPlaylists([]);

    expect(player.getState()).toMatchObject({
      playlistId: null,
      loadedTrackId: null,
      isPlaying: false,
    });
    expect(media.element().paused).toBe(true);
    expect(places).not.toHaveBeenCalled();
  });

  it('restores a removed track before the stored resume place, writing no place for the restore', () => {
    const { player, places } = createPlaylistPlayer(
      playlist('calm', ['a', 'c'], {
        repeat_mode: 'off',
        resume_track_id: 'c',
      }),
    );

    player.restore({
      volume: 1,
      muted: false,
      shuffle: false,
      repeat: 'off',
      track_id: 'b',
      playlist_id: 'calm',
      position_ms: 3000,
    });

    expect(player.getState()).toMatchObject({
      playlistId: 'calm',
      loadedTrackId: 'b',
      isPlaying: false,
    });
    expect(places).not.toHaveBeenCalled();
    player.next();
    expect(player.getState().loadedTrackId).toBe('c');
  });

  it.each([
    [
      'a library track',
      (player: AudioPlayer) => {
        player.pressTrack('c');
      },
    ],
    [
      "another playlist's row",
      (player: AudioPlayer) => {
        player.pressPlaylistTrack('other', 'c');
      },
    ],
  ])('keeps the exact place when %s takes over', async (_case, takeOver) => {
    const { player, places } = createPlaylistPlayer(
      playlist('calm', ['a']),
      playlist('other', ['c']),
    );
    player.startPlaylist('calm');
    await settle();
    media.element().currentTime = 7.25;
    takeOver(player);

    expect(places).toHaveBeenCalledWith('calm', {
      trackId: 'a',
      seconds: 7.25,
    });
  });

  it('keeps the follower as the place when the loaded track is deleted from the library', async () => {
    const { player, places } = createPlaylistPlayer(
      playlist('calm', ['a', 'b']),
    );
    player.startPlaylist('calm');
    await settle();
    player.setLibrary([LIBRARY[1]]);

    expect(places).toHaveBeenLastCalledWith('calm', {
      trackId: 'b',
      seconds: 0,
    });
    expect(player.getState().playlistId).toBeNull();
  });

  it('reports a place once, not again for a repeated report or an unchanged list, and not after unsubscribing', async () => {
    const calm = playlist('calm', ['a']);
    const { player } = createPlaylistPlayer(calm);
    const listener = vi.fn();
    const unsubscribe = player.subscribePlace(listener);
    player.startPlaylist('calm');
    await settle();

    media.element().dispatchEvent(new Event('timeupdate'));
    player.setPlaylists([{ ...calm }]);
    expect(listener).toHaveBeenCalledOnce();

    unsubscribe();
    player.seek(9);
    expect(listener).toHaveBeenCalledOnce();
  });

  it('skips a track of the playlist that the library does not hold', async () => {
    const { player } = createPlaylistPlayer(
      playlist('calm', ['gone', 'b'], { repeat_mode: 'off' }),
    );

    player.startPlaylist('calm');
    await settle();

    expect(player.getState().loadedTrackId).toBe('b');
  });

  it('counts the started track into the shuffle round, so it is not drawn again', () => {
    const { player } = createPlaylistPlayer(
      playlist('calm', ['a', 'b'], { shuffle: 1, repeat_mode: 'off' }),
    );
    player.startPlaylist('calm');

    player.next();
    expect(player.getState().loadedTrackId).toBe('b');
    player.next();

    expect(player.getState()).toMatchObject({
      loadedTrackId: 'b',
      isPlaying: false,
    });
  });

  it('goes back under shuffle to what was picked before, within the playlist', () => {
    const { player } = createPlaylistPlayer(
      playlist('calm', ['a', 'b'], { shuffle: 1 }),
    );
    player.startPlaylist('calm');
    player.pressPlaylistTrack('calm', 'b');

    player.previous();

    expect(player.getState().loadedTrackId).toBe('a');
  });

  it('starts a new shuffle round for the library, so previous does not return to the playlist', () => {
    const { player } = createPlaylistPlayer(
      playlist('calm', ['a', 'c'], { shuffle: 1 }),
    );
    player.startPlaylist('calm');
    player.pressPlaylistTrack('calm', 'c');
    player.pressTrack('b');

    player.previous();

    expect(player.getState().loadedTrackId).toBe('b');
  });

  it('plays the library in order after an unshuffled playlist', () => {
    const { player } = createPlaylistPlayer(playlist('calm', ['a']));
    player.startPlaylist('calm');
    player.pressTrack('c');

    player.previous();

    expect(player.getState().loadedTrackId).toBe('b');
  });

  it('forgets a removed track in the shuffle history', () => {
    const calm = playlist('calm', ['a', 'b'], { shuffle: 1 });
    const { player } = createPlaylistPlayer(calm);
    player.startPlaylist('calm');
    player.next();

    player.setPlaylists([{ ...calm, trackIds: ['b'] }]);
    player.previous();

    expect(player.getState().loadedTrackId).toBe('b');
  });

  it('repeats this track also in a playlist', async () => {
    const { player } = createPlaylistPlayer(
      playlist('calm', ['a', 'b'], { repeat_mode: 'one' }),
    );
    player.startPlaylist('calm');
    await settle();

    media.finish();

    expect(player.getState()).toMatchObject({
      loadedTrackId: 'a',
      isPlaying: true,
    });
  });

  it.each([
    [
      'played on',
      (player: AudioPlayer) => {
        player.toggle();
      },
    ],
    [
      'jumped in',
      (player: AudioPlayer) => {
        player.seek(5);
      },
    ],
  ])(
    'keeps a place again once a playlist that ran to its end is %s',
    async (_case, resume) => {
      const { player, places } = createPlaylistPlayer(
        playlist('once', ['a'], { repeat_mode: 'off' }),
      );
      player.startPlaylist('once');
      await settle();
      media.finish();

      resume(player);

      expect(places.mock.lastCall?.[1]).toMatchObject({ trackId: 'a' });
    },
  );
});

describe('createAudioPlayer with fades', () => {
  const startCalm = async (
    settings: Partial<PlayablePlaylist> = {},
    trackIds = ['a', 'b'],
  ) => {
    const calm = playlist('calm', trackIds, {
      between_tracks: 'crossfade',
      ...settings,
    });
    const { player, places } = createPlaylistPlayer(
      calm,
      playlist('soft', ['c'], { comes_in: 'crossfade' }),
    );
    player.startPlaylist('calm');
    await settle();
    return { player, places, calm };
  };

  const playTo = async (seconds: number, length = 60) => {
    media.knowDuration(length);
    media.element().currentTime = seconds;
    media.element().dispatchEvent(new Event('timeupdate'));
    await settle();
  };

  it('brings a cross-fading playlist in a second after the old sound began to go, showing it at once', async () => {
    const { player } = await startCalm();
    const old = media.element();

    player.startPlaylist('soft');
    await settle();

    expect(player.getState()).toMatchObject({
      playlistId: 'soft',
      loadedTrackId: 'c',
      isPlaying: true,
    });
    const next = media.element();
    expect(next.getAttribute('src')).toBe('asset://c.ogg');
    expect(next.paused).toBe(true);
    expect(old.paused).toBe(false);

    fade.advance(1000);

    expect(next.paused).toBe(false);
  });

  it('stays silent when paused while the next playlist waits, and plays only that one on', async () => {
    const { player } = await startCalm();
    const old = media.element();
    player.startPlaylist('soft');
    await settle();

    player.toggle();
    fade.advance(1000);
    expect([old.paused, media.element().paused]).toEqual([true, true]);
    player.toggle();

    expect([old.paused, media.element().paused]).toEqual([true, false]);
  });

  it('starts a row of a cross-fading playlist at once', async () => {
    const { player } = await startCalm();

    player.pressPlaylistTrack('soft', 'c');
    await settle();

    expect(media.element().paused).toBe(false);
    expect(media.element().volume).toBe(1);
  });

  it('cross-fades into the next track 3 s before the end, once', async () => {
    const { player } = await startCalm();
    const old = media.element();

    await playTo(56.9);
    expect(player.getState().loadedTrackId).toBe('a');
    await playTo(57);

    expect(player.getState().loadedTrackId).toBe('b');
    expect(old.paused).toBe(false);
    old.dispatchEvent(new Event('timeupdate'));
    expect(player.getState().loadedTrackId).toBe('b');
    fade.advance(1000);
    expect(media.element().paused).toBe(false);
  });

  it('cross-fades out of a removed track despite repeat this track', async () => {
    const { player, calm } = await startCalm({ repeat_mode: 'one' });
    player.setPlaylists([{ ...calm, trackIds: ['b'] }]);

    await playTo(57);

    expect(player.getState().loadedTrackId).toBe('b');
  });

  it.each([
    ['a track shorter than 12 s', {}, 11.9, 10],
    ['a track of unknown length', {}, Number.NaN, 10],
    ['a playlist set to no fade', { between_tracks: 'none' } as const, 60, 58],
    ['repeat this track', { repeat_mode: 'one' } as const, 60, 58],
    ['the last track without repeat', { repeat_mode: 'off' } as const, 60, 58],
  ])('makes no cross-fade for %s', async (name, settings, length, seconds) => {
    const last = name === 'the last track without repeat';
    const { player } = await startCalm(settings, last ? ['a'] : ['a', 'b']);

    await playTo(seconds, length);

    expect(player.getState()).toMatchObject({
      loadedTrackId: 'a',
      isPlaying: true,
    });
  });

  it('cross-fades a track of 12 s', async () => {
    const { player } = await startCalm();

    await playTo(10, 12);

    expect(player.getState().loadedTrackId).toBe('b');
  });

  it('makes no cross-fade while paused, nor for a track from the library', async () => {
    const { player } = await startCalm();
    player.toggle();
    await playTo(58);
    expect(player.getState().loadedTrackId).toBe('a');

    player.pressTrack('b');
    await settle();
    await playTo(58);

    expect(player.getState().loadedTrackId).toBe('b');
  });

  it.each([
    ['the running playlist is deleted', [] as PlayablePlaylist[]],
    ['the loaded track’s file fails', null],
  ])('silences the fading sound too when %s', async (_case, lists) => {
    const { player } = await startCalm();
    const old = media.element();
    await playTo(58);

    if (lists === null) media.fail();
    else player.setPlaylists(lists);

    expect(old.hasAttribute('src')).toBe(false);
    expect(player.getState().isPlaying).toBe(false);
  });

  it('silences the fading sound of a track deleted from the library', async () => {
    const { player } = await startCalm();
    const old = media.element();
    await playTo(58);

    player.setLibrary([LIBRARY[1], LIBRARY[2]]);

    expect(old.hasAttribute('src')).toBe(false);
    expect(player.getState().loadedTrackId).toBe('b');
  });

  it('stops everything when the old sound is paused from outside', async () => {
    const { player } = await startCalm();
    const old = media.element();
    await playTo(58);

    old.pause();

    expect(player.getState().isPlaying).toBe(false);
    expect(old.hasAttribute('src')).toBe(false);
    fade.advance(1000);
    expect(media.element().paused).toBe(true);
  });

  it('plays a delayed playlist only once its file is there', async () => {
    const { player } = await startCalm();
    fetchUrl.mockImplementation(() => new Promise(() => null));
    player.startPlaylist('soft');
    media.play.mockClear();

    fade.advance(1000);

    expect(media.play).not.toHaveBeenCalled();
  });

  it('lets a sound fade on when the library changes without losing its track', async () => {
    const { player } = await startCalm();
    const old = media.element();
    await playTo(58);

    player.setLibrary([LIBRARY[0], LIBRARY[1]]);

    expect(old.hasAttribute('src')).toBe(true);
  });

  it('never gives a deleted track its late file', async () => {
    let release: (url: string) => void = () => null;
    fetchUrl.mockImplementation(
      () => new Promise((resolve) => (release = resolve)),
    );
    const player = createAudioPlayer(fetchUrl, fade.clock);
    player.setLibrary(LIBRARY);
    player.pressTrack('a');

    player.setLibrary([LIBRARY[1]]);
    release('asset://a.mp3');
    await settle();

    expect(media.element().getAttribute('src')).toBeNull();
  });

  it('keeps the replaced sound going for half a second after next', async () => {
    const { player } = await startCalm();
    const old = media.element();

    player.next();
    await settle();

    expect(media.element()).not.toBe(old);
    expect(media.element().paused).toBe(false);
    expect(old.paused).toBe(false);
    fade.advance(500);
    expect(old.hasAttribute('src')).toBe(false);
  });
});
