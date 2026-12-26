import type { AudioTrack } from '@db/audio-track';

type LibraryTrack = Pick<AudioTrack, 'id' | 'file_extension'>;

export type AudioPlayerState = {
  loadedTrackId: string | null;
  // What the UI shows: set by the controls at once and corrected from what the media element reports.
  isPlaying: boolean;
  hasFailed: boolean;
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
  // Position and duration are read apart from the state, so a time tick re-renders only what reads them.
  getPosition: () => number;
  getDuration: () => number | null;
  stopSound: () => void;
};

const NOTHING_LOADED: AudioPlayerState = {
  loadedTrackId: null,
  isPlaying: false,
  hasFailed: false,
};

const RESTART_AFTER_SECONDS = 3;

export const createAudioPlayer = (
  fetchUrl: (id: string, extension: string) => Promise<string>,
): AudioPlayer => {
  const media = new Audio();
  const listeners = new Set<() => void>();
  let state = NOTHING_LOADED;
  let library: LibraryTrack[] = [];
  // Counts loads, so the answer for a load that another one replaced is dropped.
  let generation = 0;
  // Where the element goes once it has a file; a seek before then has nothing to act on.
  let pendingPosition = 0;

  const notify = (): void => {
    for (const listener of listeners) listener();
  };

  const update = (change: Partial<AudioPlayerState>): void => {
    const next = { ...state, ...change };
    if (
      next.loadedTrackId === state.loadedTrackId &&
      next.isPlaying === state.isPlaying &&
      next.hasFailed === state.hasFailed
    ) {
      return;
    }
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
    if (hasSource()) media.currentTime = seconds;
    else pendingPosition = seconds;
    notify();
  };

  const load = (track: LibraryTrack, isPlaying: boolean): void => {
    generation += 1;
    const loadGeneration = generation;
    pendingPosition = 0;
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
    if (track !== null) load(track, true);
  };

  const loadedIndex = (): number =>
    library.findIndex((track) => track.id === state.loadedTrackId);

  const next = (): void => {
    if (state.loadedTrackId === null) return;
    const following = library.at(loadedIndex() + 1) ?? null;
    if (following !== null) {
      load(following, state.isPlaying);
      return;
    }
    update({ isPlaying: false });
    media.pause();
    seek(0);
  };

  const previous = (): void => {
    if (state.loadedTrackId === null) return;
    const index = loadedIndex();
    if (getPosition() > RESTART_AFTER_SECONDS || index === 0) {
      seek(0);
      return;
    }
    load(library[index - 1], state.isPlaying);
  };

  // `media.ended` and the intent together make a second end event of the same track do nothing.
  const advanceAtEnd = (): void => {
    if (!media.ended || !state.isPlaying) return;
    next();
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
    getPosition,
    getDuration,
    stopSound: () => {
      media.pause();
    },
  };
};
