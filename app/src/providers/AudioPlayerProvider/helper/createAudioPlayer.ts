import type { SettingsValueMap } from '@db/_settings';
import type { AudioTrack } from '@db/audio-track';
import { REPEAT_MODES, type RepeatMode } from '@domain/audio-tracks';
import {
  getPlaylistStart,
  type PlayablePlaylist,
  type PlaylistPlace,
} from '@domain/playlists';
import type { FadeClock } from './createFadeClock';
import { createVoiceMixer } from './createVoiceMixer';
import { CROSSFADE_SECONDS, getFadePlan, type Transition } from './getFadePlan';
import { getNextInOrder, type ShuffleOrder } from './getNextInOrder';
import { getPlayingOrder } from './getPlayingOrder';
import { getPlaylistPlace } from './getPlaylistPlace';
import { getPreviousInOrder } from './getPreviousInOrder';
import { getRememberedPosition } from './getRememberedPosition';
import { pruneOrder } from './pruneOrder';
import { recordPick } from './recordPick';

type LibraryTrack = Pick<AudioTrack, 'id' | 'file_extension'>;

export type AudioPlayerState = {
  loadedTrackId: string | null;
  // The playlist in the bar; null while a library track or nothing is loaded.
  playlistId: string | null;
  isPlaying: boolean;
  hasFailed: boolean;
  isShuffled: boolean;
  repeat: RepeatMode;
  volume: number;
  isMuted: boolean;
};

type PlaceListener = (playlistId: string, place: PlaylistPlace | null) => void;

export type AudioPlayer = {
  subscribe: (listener: () => void) => () => void;
  getState: () => AudioPlayerState;
  setLibrary: (tracks: LibraryTrack[]) => void;
  setPlaylists: (playlists: PlayablePlaylist[]) => void;
  subscribePlace: (listener: PlaceListener) => () => void;
  startPlaylist: (playlistId: string) => void;
  pressPlaylistTrack: (playlistId: string, trackId: string) => void;
  pressTrack: (id: string) => void;
  toggle: () => void;
  previous: () => void;
  next: () => void;
  seek: (seconds: number) => void;
  toggleShuffle: () => void;
  cycleRepeat: () => void;
  setVolume: (volume: number) => void;
  toggleMute: () => void;
  getPosition: () => number;
  previewPosition: (seconds: number | null) => void;
  getDuration: () => number | null;
  getRemembered: () => SettingsValueMap['audioPlayer'];
  restore: (remembered: SettingsValueMap['audioPlayer']) => void;
  stopSound: () => void;
};

const NOTHING_LOADED = {
  loadedTrackId: null,
  playlistId: null,
  isPlaying: false,
  hasFailed: false,
};

const INITIAL_STATE: AudioPlayerState = {
  ...NOTHING_LOADED,
  isShuffled: false,
  repeat: 'off',
  volume: 1,
  isMuted: false,
};

const RESTART_AFTER_SECONDS = 3;
const MIN_FADED_SECONDS = 12;

const shuffleFrom = (id: string): ShuffleOrder => ({
  history: [id],
  cursor: 0,
  round: [id],
});

export const createAudioPlayer = (
  fetchUrl: (id: string, extension: string) => Promise<string>,
  clock: FadeClock,
): AudioPlayer => {
  const mixer = createVoiceMixer(clock, {
    start: () => {
      if (state.isPlaying && hasSource()) play();
    },
    ended: () => {
      advanceAtEnd();
    },
    timeupdate: () => {
      advanceAtEnd();
      fadeIntoNext();
      notify();
    },
    durationchange: () => {
      notify();
    },
    pause: () => {
      const media = mixer.getElement();
      if (hasSource() && media.paused && !media.ended) interrupt();
    },
    interrupt: () => {
      interrupt();
    },
    play: () => {
      if (hasSource() && !mixer.getElement().paused) {
        update({ isPlaying: true });
      }
    },
    error: () => {
      if (!hasSource()) return;
      update({ isPlaying: false, hasFailed: true });
      mixer.pause();
    },
  });
  const listeners = new Set<() => void>();
  let state = INITIAL_STATE;
  const placeListeners = new Set<PlaceListener>();
  let library: LibraryTrack[] = [];
  let playlists: PlayablePlaylist[] = [];
  let queue: string[] = [];
  let lastPlace: string | null = null;
  let hasRunOut = false;
  let isRestoring = false;
  let order: ShuffleOrder | null = null;
  let generation = 0;
  let pendingPosition = 0;
  let seekedTo = 0;
  let position = 0;
  // Keyed by its track, so a track loaded meanwhile shows its own place.
  let preview: { trackId: string | null; seconds: number } | null = null;
  let duration: number | null = null;

  const hasSource = (): boolean => mixer.getElement().hasAttribute('src');

  const readPosition = (): number =>
    hasSource() ? mixer.getElement().currentTime : pendingPosition;

  const readDuration = (): number | null => {
    const { duration } = mixer.getElement();
    return hasSource() && Number.isFinite(duration) ? duration : null;
  };

  const findTrack = (id: string | null): LibraryTrack | null =>
    library.find((track) => track.id === id) ?? null;

  const findPlaylist = (id: string | null): PlayablePlaylist | null =>
    playlists.find((playlist) => playlist.id === id) ?? null;

  const libraryIds = (): string[] => library.map((track) => track.id);

  const membersOf = (playlistId: string | null): string[] =>
    findPlaylist(playlistId)?.trackIds.filter((id) => findTrack(id) !== null) ??
    [];

  const queueIds = (): string[] =>
    state.playlistId === null ? libraryIds() : queue;

  const emitPlace = (seconds: number): void => {
    const { playlistId, loadedTrackId } = state;
    if (isRestoring || loadedTrackId === null) return;
    // A deleted playlist has no place to keep.
    if (playlistId === null || findPlaylist(playlistId) === null) return;
    const place = hasRunOut
      ? null
      : getPlaylistPlace(membersOf(playlistId), queue, loadedTrackId, seconds);
    const key = JSON.stringify([playlistId, place]);
    if (key === lastPlace) return;
    lastPlace = key;
    // The player's own copy takes the place at once: a start right after reads it before the stored list is back.
    playlists = playlists.map((playlist) =>
      playlist.id === playlistId
        ? {
            ...playlist,
            resume_track_id: place?.trackId ?? null,
            resume_position_ms: Math.round((place?.seconds ?? 0) * 1000),
          }
        : playlist,
    );
    for (const listener of placeListeners) listener(playlistId, place);
  };

  const readSteppedPosition = (): number =>
    getRememberedPosition(state.isPlaying, readPosition(), seekedTo);

  const notify = (): void => {
    position = readPosition();
    duration = readDuration();
    for (const listener of listeners) listener();
    emitPlace(readSteppedPosition());
  };

  const update = (change: Partial<AudioPlayerState>): void => {
    const next = { ...state, ...change };
    const keys = Object.keys(next) as (keyof AudioPlayerState)[];
    if (keys.every((key) => next[key] === state[key])) return;
    state = next;
    notify();
  };

  const play = (): void => {
    if (mixer.isWaiting()) return;
    const playedGeneration = generation;
    const media = mixer.getElement();
    media.play().catch(() => {
      if (playedGeneration !== generation || state.hasFailed) return;
      update({ isPlaying: !media.paused });
    });
  };

  const moveTo = (seconds: number): void => {
    seekedTo = seconds;
    if (hasSource()) mixer.getElement().currentTime = seconds;
    else pendingPosition = seconds;
    notify();
  };

  const abandonLoad = (): number => {
    generation += 1;
    pendingPosition = 0;
    return generation;
  };

  const load = (
    track: LibraryTrack,
    isPlaying: boolean,
    startSeconds = 0,
    change: Partial<AudioPlayerState> = {},
    transition: Transition = 'press',
  ): void => {
    const loadGeneration = abandonLoad();
    mixer.change(track.id, getFadePlan(transition, mixer.isSounding()));
    pendingPosition = startSeconds;
    seekedTo = startSeconds;
    hasRunOut = false;
    const { playlistId } = { ...state, ...change };
    // Read only while a playlist is in the bar; without one it holds the loaded track alone.
    queue = getPlayingOrder(membersOf(playlistId), queue, track.id);
    // One change: a playlist beside another's track would be taken for its place.
    update({
      ...change,
      loadedTrackId: track.id,
      isPlaying,
      hasFailed: false,
    });
    notify();
    fetchUrl(track.id, track.file_extension).then(
      (url) => {
        if (loadGeneration !== generation) return;
        const media = mixer.getElement();
        media.src = url;
        media.currentTime = pendingPosition;
        if (state.isPlaying) play();
      },
      () => {
        if (loadGeneration !== generation) return;
        update({ isPlaying: false, hasFailed: true });
      },
    );
  };

  const toggle = (): void => {
    const loaded = findTrack(state.loadedTrackId);
    if (loaded === null) return;
    if (state.hasFailed) {
      load(loaded, true);
    } else if (state.isPlaying) {
      update({ isPlaying: false });
      mixer.pause();
    } else {
      hasRunOut = false;
      update({ isPlaying: true });
      if (hasSource()) play();
    }
  };

  const interrupt = (): void => {
    update({ isPlaying: false });
    mixer.pause();
  };

  // Before another queue takes over: the playlist in the bar keeps the exact place it is left at.
  const leavePlaylist = (): void => {
    emitPlace(readPosition());
  };

  const pressTrack = (id: string): void => {
    if (id === state.loadedTrackId) {
      toggle();
      return;
    }
    const track = findTrack(id);
    if (track === null) return;
    if (state.playlistId !== null) {
      leavePlaylist();
      if (order !== null) order = shuffleFrom(id);
    } else if (order !== null) {
      order = recordPick(order, id, libraryIds());
    }
    load(track, true, 0, { playlistId: null });
  };

  const start = (
    playlist: PlayablePlaylist,
    { trackId, seconds }: PlaylistPlace,
    transition: Transition,
  ): void => {
    const track = findTrack(trackId);
    if (track === null) return;
    const isShuffled = playlist.shuffle === 1;
    order = isShuffled ? shuffleFrom(trackId) : null;
    load(
      track,
      true,
      seconds,
      { playlistId: playlist.id, isShuffled, repeat: playlist.repeat_mode },
      transition,
    );
  };

  const startPlaylist = (playlistId: string): void => {
    if (playlistId === state.playlistId && state.isPlaying) return;
    leavePlaylist();
    const playlist = findPlaylist(playlistId);
    if (playlist === null) return;
    const place = getPlaylistStart({
      ...playlist,
      trackIds: membersOf(playlistId),
    });
    if (place !== null) start(playlist, place, playlist.comes_in);
  };

  const pressPlaylistTrack = (playlistId: string, trackId: string): void => {
    if (playlistId !== state.playlistId) {
      leavePlaylist();
      const playlist = findPlaylist(playlistId);
      if (playlist !== null) {
        start(playlist, { trackId, seconds: 0 }, 'press');
      }
      return;
    }
    if (trackId === state.loadedTrackId) {
      toggle();
      return;
    }
    const track = findTrack(trackId);
    if (track === null) return;
    if (order !== null) order = recordPick(order, trackId, queueIds());
    load(track, true);
  };

  const getFollowing = (loadedTrackId: string) => {
    const isEmptied =
      state.playlistId !== null && membersOf(state.playlistId).length === 0;
    if (isEmptied) return { track: null, order };
    const following = getNextInOrder(
      queueIds(),
      loadedTrackId,
      order,
      state.repeat === 'all',
    );
    return { track: findTrack(following.id), order: following.order };
  };

  const next = (): void => {
    if (state.loadedTrackId === null) return;
    const following = getFollowing(state.loadedTrackId);
    order = following.order;
    if (following.track !== null) {
      load(following.track, state.isPlaying);
      return;
    }
    hasRunOut = true;
    update({ isPlaying: false });
    mixer.pause();
    moveTo(0);
  };

  const fadeIntoNext = (): void => {
    const { loadedTrackId, playlistId, isPlaying, repeat } = state;
    if (
      findPlaylist(playlistId)?.between_tracks !== 'crossfade' ||
      loadedTrackId === null ||
      !isPlaying ||
      repeat === 'one' ||
      mixer.isWaiting()
    ) {
      return;
    }
    const length = readDuration();
    if (length === null || length < MIN_FADED_SECONDS) return;
    const media = mixer.getElement();
    const secondsLeft = length - media.currentTime;
    if (media.ended || secondsLeft > CROSSFADE_SECONDS) return;
    const following = getFollowing(loadedTrackId);
    if (following.track === null) return;
    order = following.order;
    load(following.track, true, 0, {}, { secondsLeft });
  };

  const previous = (): void => {
    if (state.loadedTrackId === null) return;
    const preceding = getPreviousInOrder(
      queueIds(),
      state.loadedTrackId,
      order,
    );
    const track = findTrack(preceding.id);
    if (readPosition() > RESTART_AFTER_SECONDS || track === null) {
      seek(0);
      return;
    }
    order = preceding.order;
    load(track, state.isPlaying);
  };

  const advanceAtEnd = (): void => {
    if (!mixer.getElement().ended || !state.isPlaying) return;
    // A track removed from the playlist in the bar plays once to its end.
    const isRemoved =
      state.playlistId !== null &&
      !membersOf(state.playlistId).includes(state.loadedTrackId ?? '');
    if (state.repeat === 'one' && !isRemoved) {
      moveTo(0);
      play();
      return;
    }
    next();
  };

  const toggleShuffle = (): void => {
    const current = state.loadedTrackId === null ? [] : [state.loadedTrackId];
    order =
      order === null ? { history: current, cursor: 0, round: current } : null;
    update({ isShuffled: order !== null });
  };

  const cycleRepeat = (): void => {
    const nextIndex = REPEAT_MODES.indexOf(state.repeat) + 1;
    update({ repeat: REPEAT_MODES[nextIndex % REPEAT_MODES.length] });
  };

  const seek = (seconds: number): void => {
    hasRunOut = false;
    moveTo(seconds);
  };

  const previewPosition = (seconds: number | null): void => {
    preview =
      seconds === null ? null : { trackId: state.loadedTrackId, seconds };
    for (const listener of listeners) listener();
  };

  // A list change that leaves the loaded track's playlist as it was touches neither order nor place.
  const followLists = (change: () => void): void => {
    const { playlistId, loadedTrackId } = state;
    const before = JSON.stringify(membersOf(playlistId));
    change();
    mixer.drop((id) => findTrack(id) === null);
    if (order !== null) order = pruneOrder(order, libraryIds());
    if (loadedTrackId === null) return;
    const isGone =
      findTrack(loadedTrackId) === null ||
      (playlistId !== null && findPlaylist(playlistId) === null);
    if (isGone) {
      leavePlaylist();
      abandonLoad();
      mixer.silence();
      update(NOTHING_LOADED);
      return;
    }
    // Always so without a playlist in the bar: it has no members before or after.
    if (JSON.stringify(membersOf(playlistId)) === before) return;
    queue = getPlayingOrder(membersOf(playlistId), queue, loadedTrackId);
    if (order !== null) order = pruneOrder(order, queue);
    // Sent again, so a write that raced the removal is put right.
    lastPlace = null;
    notify();
  };

  const getRemembered = (): SettingsValueMap['audioPlayer'] => ({
    volume: state.volume,
    muted: state.isMuted,
    shuffle: state.isShuffled,
    repeat: state.repeat,
    track_id: state.loadedTrackId,
    playlist_id: state.playlistId,
    position_ms: Math.round(readSteppedPosition() * 1000),
  });

  const applyVolume = (volume: number, isMuted: boolean): void => {
    mixer.setVolume(volume, isMuted);
    update({ volume, isMuted });
  };

  const restore = (remembered: SettingsValueMap['audioPlayer']): void => {
    // Restoring is no visit of the playlist: it writes no place.
    isRestoring = true;
    applyVolume(remembered.volume, remembered.muted);
    update({ repeat: remembered.repeat });
    const track =
      state.loadedTrackId === null ? findTrack(remembered.track_id) : null;
    if (track !== null) {
      const playlist = findPlaylist(remembered.playlist_id);
      // The stored resume place is where a track removed meanwhile stood.
      queue = [track.id, playlist?.resume_track_id ?? ''];
      load(track, false, remembered.position_ms / 1000, {
        playlistId: playlist?.id ?? null,
      });
    }
    if (remembered.shuffle !== state.isShuffled) toggleShuffle();
    isRestoring = false;
  };

  return {
    subscribe: (listener) => {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
    getState: () => state,
    setLibrary: (tracks) => {
      followLists(() => {
        library = tracks;
      });
    },
    setPlaylists: (list) => {
      followLists(() => {
        playlists = list;
      });
    },
    subscribePlace: (listener) => {
      placeListeners.add(listener);
      return () => {
        placeListeners.delete(listener);
      };
    },
    startPlaylist,
    pressPlaylistTrack,
    pressTrack,
    toggle,
    previous,
    next,
    seek,
    toggleShuffle,
    cycleRepeat,
    setVolume: (volume) => {
      applyVolume(volume, false);
    },
    toggleMute: () => {
      applyVolume(state.volume, !state.isMuted);
    },
    getPosition: () =>
      preview?.trackId === state.loadedTrackId ? preview.seconds : position,
    previewPosition,
    getDuration: () => duration,
    getRemembered,
    restore,
    stopSound: () => {
      mixer.pause();
    },
  };
};
