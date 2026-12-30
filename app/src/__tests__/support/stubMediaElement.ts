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

export const stubMediaElement = () => {
  const states = new WeakMap<HTMLMediaElement, MediaState>();
  const created: HTMLMediaElement[] = [];
  const RealAudio = window.Audio;
  vi.stubGlobal(
    'Audio',
    vi.fn(function () {
      const audio = new RealAudio();
      created.push(audio);
      return audio;
    }),
  );
  // jsdom has no workers; a player under test fades only when its clock is driven.
  vi.stubGlobal(
    'Worker',
    vi.fn(function () {
      return { postMessage: vi.fn() };
    }),
  );

  const stateOf = (element: HTMLMediaElement): MediaState => {
    const known = states.get(element) ?? null;
    if (known !== null) return known;
    const state = freshState();
    states.set(element, state);
    return state;
  };

  const elementAt = (index: number): HTMLMediaElement => {
    const found = created.at(index) ?? null;
    if (found === null) {
      throw new Error('No media element was created');
    }
    return found;
  };

  // The one created last: the player's current voice.
  const element = (): HTMLMediaElement => elementAt(-1);

  const emit = (type: string, target = element()): void => {
    target.dispatchEvent(new Event(type));
  };

  const finish = (target = element()): void => {
    const state = stateOf(target);
    state.ended = true;
    state.paused = true;
    emit('pause', target);
    emit('ended', target);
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
    const state = stateOf(this);
    state.paused = false;
    state.ended = false;
    emit('play', this);
    return Promise.resolve();
  });
  vi.spyOn(prototype, 'pause').mockImplementation(function (
    this: HTMLMediaElement,
  ) {
    const state = stateOf(this);
    if (state.paused) return;
    state.paused = true;
    emit('pause', this);
  });
  vi.spyOn(prototype, 'load').mockImplementation(function (
    this: HTMLMediaElement,
  ) {
    Object.assign(stateOf(this), freshState());
  });

  return {
    play,
    element,
    elementAt,
    finish,
    finishSilently: (): void => {
      stateOf(element()).ended = true;
      emit('timeupdate');
    },
    fail: (): void => {
      emit('error');
    },
    knowDuration: (seconds: number): void => {
      stateOf(element()).duration = seconds;
      emit('durationchange');
    },
  };
};
