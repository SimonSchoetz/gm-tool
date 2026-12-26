import { vi } from 'vitest';

type MediaState = {
  paused: boolean;
  ended: boolean;
  currentTime: number;
  duration: number;
};

const freshState = (): MediaState => ({
  paused: true,
  ended: false,
  currentTime: 0,
  duration: Number.NaN,
});

// jsdom implements no playback: `play`, `pause` and `load` only report that they are missing. This stands in for them on every media element, dispatching the events a browser would, and lets a test drive the element the code under test last used. `vi.restoreAllMocks()` removes it.
export const stubMediaElement = () => {
  const states = new WeakMap<HTMLMediaElement, MediaState>();
  let latest: HTMLMediaElement | null = null;

  const stateOf = (element: HTMLMediaElement): MediaState => {
    const known = states.get(element) ?? null;
    if (known !== null) return known;
    const state = freshState();
    states.set(element, state);
    return state;
  };

  const use = (element: HTMLMediaElement): MediaState => {
    latest = element;
    return stateOf(element);
  };

  const element = (): HTMLMediaElement => {
    if (latest === null) {
      throw new Error('No media element was used yet');
    }
    return latest;
  };

  const emit = (type: string): void => {
    element().dispatchEvent(new Event(type));
  };

  const prototype = window.HTMLMediaElement.prototype;
  vi.spyOn(prototype, 'paused', 'get').mockImplementation(function (
    this: HTMLMediaElement,
  ) {
    return stateOf(this).paused;
  });
  vi.spyOn(prototype, 'ended', 'get').mockImplementation(function (
    this: HTMLMediaElement,
  ) {
    return stateOf(this).ended;
  });
  vi.spyOn(prototype, 'duration', 'get').mockImplementation(function (
    this: HTMLMediaElement,
  ) {
    return stateOf(this).duration;
  });
  vi.spyOn(prototype, 'currentTime', 'get').mockImplementation(function (
    this: HTMLMediaElement,
  ) {
    return stateOf(this).currentTime;
  });
  vi.spyOn(prototype, 'currentTime', 'set').mockImplementation(function (
    this: HTMLMediaElement,
    value: number,
  ) {
    const state = stateOf(this);
    state.currentTime = value;
    state.ended = false;
  });
  const play = vi.spyOn(prototype, 'play').mockImplementation(function (
    this: HTMLMediaElement,
  ) {
    const state = use(this);
    state.paused = false;
    state.ended = false;
    emit('play');
    return Promise.resolve();
  });
  vi.spyOn(prototype, 'pause').mockImplementation(function (
    this: HTMLMediaElement,
  ) {
    const state = use(this);
    if (state.paused) return;
    state.paused = true;
    emit('pause');
  });
  vi.spyOn(prototype, 'load').mockImplementation(function (
    this: HTMLMediaElement,
  ) {
    Object.assign(use(this), freshState());
  });

  return {
    play,
    element,
    // The end of a track as a browser reports it.
    finish: (): void => {
      const state = stateOf(element());
      state.ended = true;
      state.paused = true;
      emit('pause');
      emit('ended');
    },
    // The end some files reach: `ended` turns true, `paused` stays false and neither `pause` nor `ended` fires.
    finishSilently: (): void => {
      stateOf(element()).ended = true;
      emit('timeupdate');
    },
    fail: (): void => {
      emit('error');
    },
    // What a browser reports once it has read the file's length.
    knowDuration: (seconds: number): void => {
      stateOf(element()).duration = seconds;
      emit('durationchange');
    },
  };
};
