import type { SettingsValueMap } from '@db/_settings';
import type { AudioTrack } from '@db/audio-track';
import { REPEAT_MODES, type RepeatMode } from '@domain/audio-tracks';
import { getNextInOrder, type ShuffleOrder } from './getNextInOrder';
import { getPreviousInOrder } from './getPreviousInOrder';
import { getRememberedPosition } from './getRememberedPosition';
import { pruneOrder } from './pruneOrder';
import { recordPick } from './recordPick';

type LibraryTrack = Pick<AudioTrack, 'id' | 'file_extension'>;

export type AudioPlayerState = {
  loadedTrackId: string | null;
  // What the UI shows: set by the controls at once and corrected from what the media element reports.
  isPlaying: boolean;
  hasFailed: boolean;
  isShuffled: boolean;
  repeat: RepeatMode;
  // 0 to 1; muting keeps it.
  volume: number;
  isMuted: boolean;
};

export type AudioPlayer = {
  subscribe: (listener: () => void) => () => void;
  getState: () => AudioPlayerState;
  setLibrary: (tracks: LibraryTrack[]) => void;
  pressTrack: (id: string) => void;
  toggle: () => void;
  previous: () => void;
  next: () => void;
  seek: (seconds: number) => void;
  toggleShuffle: () => void;
  cycleRepeat: () => void;
  setVolume: (volume: number) => void;
  toggleMute: () => void;
  // Position and duration are read apart from the state, so a time tick re-renders only what reads them.
  getPosition: () => number;
  getDuration: () => number | null;
  // What a restart brings back, and bringing it back: paused, never playing.
  getRemembered: () => SettingsValueMap['audioPlayer'];
  restore: (remembered: SettingsValueMap['audioPlayer']) => void;
  stopSound: () => void;
};

const NOTHING_LOADED: AudioPlayerState = {
  loadedTrackId: null,
  isPlaying: false,
  hasFailed: false,
  isShuffled: false,
  repeat: 'off',
  volume: 1,
  isMuted: false,
};

const RESTART_AFTER_SECONDS = 3;

export const createAudioPlayer = (
  fetchUrl: (id: string, extension: string) => Promise<string>,
): AudioPlayer => {
  const media = new Audio();
  const listeners = new Set<() => void>();
  let state = NOTHING_LOADED;
  let library: LibraryTrack[] = [];
  // Null while shuffle is off.
  let order: ShuffleOrder | null = null;
  // Counts loads, so the answer for a load that another one replaced is dropped.
  let generation = 0;
  // Where the element goes once it has a file; a seek before then has nothing to act on.
  let pendingPosition = 0;
  // Where the last jump landed in the loaded track.
  let seekedTo = 0;

  const notify = (): void => {
    for (const listener of listeners) listener();
  };

  const update = (change: Partial<AudioPlayerState>): void => {
    const next = { ...state, ...change };
    const keys = Object.keys(next) as (keyof AudioPlayerState)[];
    if (keys.every((key) => next[key] === state[key])) return;
    state = next;
    notify();
  };

  const hasSource = (): boolean => media.hasAttribute('src');

  // `load()` also drops the events the old source had queued.
  const detach = (): void => {
    media.pause();
    media.removeAttribute('src');
    media.load();
  };

  const play = (): void => {
    const playedGeneration = generation;
    media.play().catch(() => {
      if (playedGeneration !== generation || state.hasFailed) return;
      update({ isPlaying: !media.paused });
    });
  };

  const getPosition = (): number =>
    hasSource() ? media.currentTime : pendingPosition;

  const getDuration = (): number | null =>
    hasSource() && Number.isFinite(media.duration) ? media.duration : null;

  const seek = (seconds: number): void => {
    seekedTo = seconds;
    if (hasSource()) media.currentTime = seconds;
    else pendingPosition = seconds;
    notify();
  };

  const load = (track: LibraryTrack, isPlaying: boolean): void => {
    generation += 1;
    const loadGeneration = generation;
    pendingPosition = 0;
    seekedTo = 0;
    detach();
    update({ loadedTrackId: track.id, isPlaying, hasFailed: false });
    fetchUrl(track.id, track.file_extension).then(
      (url) => {
        if (loadGeneration !== generation) return;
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

  const findTrack = (id: string | null): LibraryTrack | null =>
    library.find((track) => track.id === id) ?? null;

  const toggle = (): void => {
    const loaded = findTrack(state.loadedTrackId);
    if (loaded === null) return;
    if (state.hasFailed) {
      load(loaded, true);
    } else if (state.isPlaying) {
      update({ isPlaying: false });
      media.pause();
    } else {
      update({ isPlaying: true });
      if (hasSource()) play();
    }
  };

  const pressTrack = (id: string): void => {
    if (id === state.loadedTrackId) {
      toggle();
      return;
    }
    const track = findTrack(id);
    if (track === null) return;
    if (order !== null) order = recordPick(order, id, libraryIds());
    load(track, true);
  };

  const libraryIds = (): string[] => library.map((track) => track.id);

  const next = (): void => {
    if (state.loadedTrackId === null) return;
    const following = getNextInOrder(
      libraryIds(),
      state.loadedTrackId,
      order,
      state.repeat === 'all',
    );
    order = following.order;
    const track = findTrack(following.id);
    if (track !== null) {
      load(track, state.isPlaying);
      return;
    }
    update({ isPlaying: false });
    media.pause();
    seek(0);
  };

  const previous = (): void => {
    if (state.loadedTrackId === null) return;
    const preceding = getPreviousInOrder(
      libraryIds(),
      state.loadedTrackId,
      order,
    );
    const track = findTrack(preceding.id);
    if (getPosition() > RESTART_AFTER_SECONDS || track === null) {
      seek(0);
      return;
    }
    order = preceding.order;
    load(track, state.isPlaying);
  };

  // `media.ended` and the intent together make a second end event of the same track do nothing.
  const advanceAtEnd = (): void => {
    if (!media.ended || !state.isPlaying) return;
    if (state.repeat === 'one') {
      seek(0);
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

  const getRemembered = (): SettingsValueMap['audioPlayer'] => ({
    volume: state.volume,
    muted: state.isMuted,
    shuffle: state.isShuffled,
    repeat: state.repeat,
    track_id: state.loadedTrackId,
    position_ms: Math.round(
      getRememberedPosition(state.isPlaying, getPosition(), seekedTo) * 1000,
    ),
  });

  const applyVolume = (volume: number, isMuted: boolean): void => {
    media.volume = volume;
    media.muted = isMuted;
    update({ volume, isMuted });
  };

  const restore = (remembered: SettingsValueMap['audioPlayer']): void => {
    applyVolume(remembered.volume, remembered.muted);
    update({ repeat: remembered.repeat });
    // A track the user loaded meanwhile stays.
    const track =
      state.loadedTrackId === null ? findTrack(remembered.track_id) : null;
    if (track !== null) {
      load(track, false);
      seek(remembered.position_ms / 1000);
    }
    // After the load, so that the shuffle history starts with the loaded track.
    if (remembered.shuffle !== state.isShuffled) toggleShuffle();
  };

  media.addEventListener('ended', advanceAtEnd);
  // Some files reach their end without an `ended` event.
  media.addEventListener('timeupdate', advanceAtEnd);
  media.addEventListener('timeupdate', notify);
  media.addEventListener('durationchange', notify);
  media.addEventListener('pause', () => {
    if (hasSource() && media.paused && !media.ended) {
      update({ isPlaying: false });
    }
  });
  media.addEventListener('play', () => {
    if (hasSource() && !media.paused) update({ isPlaying: true });
  });
  media.addEventListener('error', () => {
    if (hasSource()) update({ isPlaying: false, hasFailed: true });
  });

  return {
    subscribe: (listener) => {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
    getState: () => state,
    setLibrary: (tracks) => {
      library = tracks;
      if (order !== null) order = pruneOrder(order, libraryIds());
      if (state.loadedTrackId !== null && !findTrack(state.loadedTrackId)) {
        generation += 1;
        pendingPosition = 0;
        detach();
        update(NOTHING_LOADED);
      }
    },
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
    getPosition,
    getDuration,
    getRemembered,
    restore,
    stopSound: () => {
      media.pause();
    },
  };
};
