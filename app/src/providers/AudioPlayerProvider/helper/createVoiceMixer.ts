import type { FadeClock } from './createFadeClock';
import type { FadePlan } from './getFadePlan';
import { getFadeGain } from './getFadeGain';

type Ramp = {
  direction: 'in' | 'out';
  from: number;
  startedAt: number;
  durationMs: number;
};

type Voice = {
  element: HTMLAudioElement;
  trackId: string | null;
  gain: number;
  ramp: Ramp | null;
  startAt: number | null;
  listeners: AbortController;
};

const EVENTS = [
  'ended',
  'timeupdate',
  'durationchange',
  'pause',
  'play',
  'error',
] as const;

type CurrentHandlers = Record<(typeof EVENTS)[number], () => void> & {
  start: () => void;
  interrupt: () => void;
};

type VoiceMixer = {
  getElement: () => HTMLAudioElement;
  change: (trackId: string, plan: FadePlan) => void;
  isWaiting: () => boolean;
  isSounding: () => boolean;
  pause: () => void;
  silence: () => void;
  drop: (isGone: (trackId: string) => boolean) => void;
  setVolume: (volume: number, isMuted: boolean) => void;
};

const isAudible = ({ element }: Voice): boolean =>
  element.hasAttribute('src') && !element.paused && !element.ended;

const discard = (voice: Voice): void => {
  // Listeners go first: what the element reports from here on concerns nobody.
  voice.listeners.abort();
  voice.element.pause();
  voice.element.removeAttribute('src');
  voice.element.load();
};

export const createVoiceMixer = (
  clock: FadeClock,
  handlers: CurrentHandlers,
): VoiceMixer => {
  let volume = 1;
  let isMuted = false;
  let fading: Voice[] = [];

  const apply = (voice: Voice): void => {
    voice.element.volume = volume * voice.gain;
    voice.element.muted = isMuted;
  };

  const createVoice = (trackId: string | null): Voice => {
    const voice: Voice = {
      element: new Audio(),
      trackId,
      gain: 1,
      ramp: null,
      startAt: null,
      listeners: new AbortController(),
    };
    for (const type of EVENTS) {
      voice.element.addEventListener(
        type,
        () => {
          if (voice === current) {
            handlers[type]();
          } else if (type === 'ended' || type === 'error') {
            remove((other) => other === voice);
          } else if (type === 'pause' && !voice.element.ended) {
            handlers.interrupt();
          }
        },
        { signal: voice.listeners.signal },
      );
    }
    apply(voice);
    return voice;
  };

  let current = createVoice(null);

  const remove = (isGone: (voice: Voice) => boolean): void => {
    fading = fading.filter((voice) => {
      if (!isGone(voice)) return true;
      discard(voice);
      return false;
    });
  };

  const step = (voice: Voice, now: number): boolean => {
    if (voice.ramp === null) return false;
    const { direction, from, startedAt, durationMs } = voice.ramp;
    const elapsed = now - startedAt;
    const isOver = elapsed >= durationMs;
    const share = getFadeGain(direction, isOver ? 1 : elapsed / durationMs);
    voice.gain = direction === 'out' ? from * share : share;
    apply(voice);
    return isOver;
  };

  const tick = (): void => {
    const now = performance.now();
    remove((voice) => step(voice, now));
    if (step(current, now)) current.ramp = null;
    if (current.startAt !== null && now >= current.startAt) {
      current.startAt = null;
      handlers.start();
    }
    if (
      fading.length === 0 &&
      current.ramp === null &&
      current.startAt === null
    ) {
      clock.stop();
    }
  };

  const fadeOut = (voice: Voice, durationMs: number, now: number): void => {
    voice.ramp = {
      direction: 'out',
      from: voice.gain,
      startedAt: now,
      durationMs,
    };
    voice.startAt = null;
  };

  const change = (
    trackId: string,
    { outMs, delayMs, inMs }: FadePlan,
  ): void => {
    const now = performance.now();
    for (const voice of fading) {
      const left =
        voice.ramp === null
          ? outMs
          : voice.ramp.startedAt + voice.ramp.durationMs - now;
      fadeOut(voice, Math.min(left, outMs), now);
    }
    if (isAudible(current)) {
      fadeOut(current, outMs, now);
      fading.push(current);
    } else {
      discard(current);
    }
    current = createVoice(trackId);
    current.startAt = delayMs > 0 ? now + delayMs : null;
    if (inMs > 0) {
      current.gain = 0;
      current.ramp = {
        direction: 'in',
        from: 0,
        startedAt: now + delayMs,
        durationMs: inMs,
      };
      apply(current);
    }
    if (fading.length > 0 || current.ramp !== null) clock.start(tick);
  };

  const pause = (): void => {
    for (const voice of fading) discard(voice);
    fading = [];
    current.startAt = null;
    current.ramp = null;
    current.gain = 1;
    apply(current);
    clock.stop();
    current.element.pause();
  };

  return {
    getElement: () => current.element,
    change,
    isWaiting: () => current.startAt !== null,
    isSounding: () => fading.length > 0 || isAudible(current),
    pause,
    silence: () => {
      for (const voice of [...fading, current]) discard(voice);
      fading = [];
      current = createVoice(null);
    },
    drop: (isGone) => {
      remove(({ trackId }) => trackId !== null && isGone(trackId));
    },
    setVolume: (nextVolume, nextIsMuted) => {
      volume = nextVolume;
      isMuted = nextIsMuted;
      for (const voice of [...fading, current]) apply(voice);
    },
  };
};
