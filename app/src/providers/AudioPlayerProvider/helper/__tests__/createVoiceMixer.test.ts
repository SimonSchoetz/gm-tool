import { beforeEach, describe, expect, it, vi } from 'vitest';
import { stubMediaElement } from '@/__tests__/support/stubMediaElement';
import { createVoiceMixer } from '../createVoiceMixer';
import { fakeFadeClock } from './support/fakeFadeClock';

let media: ReturnType<typeof stubMediaElement>;
let fade: ReturnType<typeof fakeFadeClock>;

const CUT = { outMs: 500, delayMs: 0, inMs: 0 };
const CROSS = { outMs: 3000, delayMs: 1000, inMs: 2000 };

const createMixer = () => {
  const handlers = {
    ended: vi.fn(),
    timeupdate: vi.fn(),
    durationchange: vi.fn(),
    pause: vi.fn(),
    play: vi.fn(),
    error: vi.fn(),
    start: vi.fn(),
    interrupt: vi.fn(),
  };
  return { handlers, mixer: createVoiceMixer(fade.clock, handlers) };
};

// Gives the current voice its source and lets it play, as the player does.
const sound = (mixer: ReturnType<typeof createMixer>['mixer']) => {
  const element = mixer.getElement();
  element.src = 'asset://track';
  void element.play();
  return element;
};

const isGone = (element: HTMLMediaElement) => !element.hasAttribute('src');

describe('createVoiceMixer', () => {
  beforeEach(() => {
    media = stubMediaElement();
    fade = fakeFadeClock();
  });

  it('fades the old voice out over its time while the new one waits, then fades in so that both end together', () => {
    const { mixer, handlers } = createMixer();
    mixer.change('a', CUT);
    const old = sound(mixer);

    mixer.change('b', CROSS);
    const next = mixer.getElement();

    expect(next).not.toBe(old);
    expect(mixer.isWaiting()).toBe(true);
    fade.advance(999);
    expect(handlers.start).not.toHaveBeenCalled();
    expect(next.volume).toBe(0);
    fade.advance(1);
    expect(handlers.start).toHaveBeenCalledOnce();
    expect(mixer.isWaiting()).toBe(false);
    sound(mixer);
    fade.advance(500);
    expect(old.volume).toBeCloseTo(Math.cos(Math.PI / 4));
    expect(next.volume).toBeCloseTo(Math.sin(Math.PI / 8));
    fade.advance(1500);
    expect(isGone(old)).toBe(true);
    expect(isGone(next)).toBe(false);
    expect(next.volume).toBe(1);
    expect(fade.isRunning()).toBe(false);
    expect(handlers.start).toHaveBeenCalledOnce();
  });

  it('starts a new voice at full volume and has the old one gone within the cut', () => {
    const { mixer } = createMixer();
    mixer.change('a', CUT);
    const old = sound(mixer);

    mixer.change('b', CUT);

    expect(mixer.isWaiting()).toBe(false);
    expect(mixer.getElement().volume).toBe(1);
    fade.advance(499);
    expect(isGone(old)).toBe(false);
    fade.advance(1);
    expect(isGone(old)).toBe(true);
    expect(fade.isRunning()).toBe(false);
  });

  it('follows the latest choice: a voice never heard is dropped, and a fading one gets no more than the new fade', () => {
    const { mixer } = createMixer();
    mixer.change('a', CUT);
    const first = sound(mixer);
    mixer.change('b', CROSS);
    const waiting = mixer.getElement();
    waiting.src = 'asset://b';

    fade.advance(100);
    mixer.change('c', CUT);

    expect(isGone(waiting)).toBe(true);
    expect(isGone(first)).toBe(false);
    fade.advance(500);
    expect(isGone(first)).toBe(true);
  });

  it('keeps a short remaining fade short when a longer one follows, without a jump in volume', () => {
    const { mixer } = createMixer();
    mixer.change('a', CUT);
    const first = sound(mixer);
    mixer.change('b', CUT);
    sound(mixer);
    fade.advance(250);
    const reached = first.volume;

    mixer.change('c', CROSS);

    expect(first.volume).toBeCloseTo(reached);
    fade.advance(10);
    expect(first.volume).toBeLessThan(reached);
    fade.advance(250);
    expect(isGone(first)).toBe(true);
  });

  it('starts unmuted at full volume, and runs the clock only while something fades', () => {
    const { mixer } = createMixer();

    mixer.change('a', CUT);
    expect([mixer.getElement().volume, mixer.getElement().muted]).toEqual([
      1,
      false,
    ]);
    expect(fade.isRunning()).toBe(false);

    mixer.change('b', { outMs: 0, delayMs: 0, inMs: 2000 });
    expect(mixer.getElement().volume).toBe(0);
    fade.advance(500);
    expect(fade.isRunning()).toBe(true);
    fade.advance(1500);
    expect(fade.isRunning()).toBe(false);
  });

  it('keeps the other voices fading when one of them ends', () => {
    const { mixer } = createMixer();
    mixer.change('a', CUT);
    const first = sound(mixer);
    mixer.change('b', CUT);
    const second = sound(mixer);
    mixer.change('c', CUT);

    media.finish(first);

    expect([isGone(first), isGone(second)]).toEqual([true, false]);
  });

  it('counts as sounding while anything is heard, and not before or after', () => {
    const { mixer } = createMixer();
    expect(mixer.isSounding()).toBe(false);
    mixer.change('a', CUT);
    sound(mixer);
    expect(mixer.isSounding()).toBe(true);

    mixer.change('b', CUT);
    expect(mixer.isSounding()).toBe(true);
    fade.advance(500);

    expect(mixer.isSounding()).toBe(false);
  });

  it('leaves only the new voice, at full volume and started at once, when paused during a fade', () => {
    const { mixer, handlers } = createMixer();
    mixer.change('a', CUT);
    const old = sound(mixer);
    mixer.change('b', CROSS);

    mixer.pause();

    expect(isGone(old)).toBe(true);
    expect(mixer.isWaiting()).toBe(false);
    expect(mixer.getElement().volume).toBe(1);
    expect(fade.isRunning()).toBe(false);
    fade.advance(2000);
    expect(handlers.start).not.toHaveBeenCalled();
  });

  it('gives volume and mute to everything that sounds, and to the voices that follow', () => {
    const { mixer } = createMixer();
    mixer.change('a', CUT);
    const old = sound(mixer);
    mixer.change('b', CUT);

    mixer.setVolume(0.5, true);

    expect([old.volume, old.muted]).toEqual([0.5, true]);
    expect(mixer.getElement().volume).toBe(0.5);
    mixer.change('c', CUT);
    expect([mixer.getElement().volume, mixer.getElement().muted]).toEqual([
      0.5,
      true,
    ]);
    mixer.setVolume(0.8, false);
    fade.advance(250);
    expect(old.volume).toBeCloseTo(0.8 * Math.cos(Math.PI / 4));
  });

  it('passes on what the current voice reports, and of a fading one only a pause from outside', () => {
    const { mixer, handlers } = createMixer();
    mixer.change('a', CUT);
    const old = sound(mixer);
    mixer.change('b', CUT);
    const current = sound(mixer);
    handlers.play.mockClear();

    current.dispatchEvent(new Event('timeupdate'));
    old.dispatchEvent(new Event('timeupdate'));
    old.dispatchEvent(new Event('durationchange'));

    expect(handlers.timeupdate).toHaveBeenCalledOnce();
    expect(handlers.durationchange).not.toHaveBeenCalled();
    old.pause();
    expect(handlers.interrupt).toHaveBeenCalledOnce();
    expect(handlers.pause).not.toHaveBeenCalled();
  });

  it.each([
    [
      'ran to its end',
      (old: HTMLMediaElement) => {
        media.finish(old);
      },
    ],
    [
      'failed',
      (old: HTMLMediaElement) => {
        old.dispatchEvent(new Event('error'));
      },
    ],
  ])(
    'takes away a fading voice that %s, saying nothing of it',
    (_case, end) => {
      const { mixer, handlers } = createMixer();
      mixer.change('a', CUT);
      const old = sound(mixer);
      mixer.change('b', CUT);

      end(old);

      expect(isGone(old)).toBe(true);
      expect(handlers.ended).not.toHaveBeenCalled();
      expect(handlers.error).not.toHaveBeenCalled();
      expect(handlers.interrupt).not.toHaveBeenCalled();
    },
  );

  it('takes away the fading voice of a track that is gone, and no other', () => {
    const { mixer } = createMixer();
    mixer.change('a', CUT);
    const first = sound(mixer);
    mixer.change('b', CUT);
    const second = sound(mixer);
    mixer.change('c', CUT);
    const current = sound(mixer);

    mixer.drop((id) => id !== 'b');

    expect([isGone(first), isGone(second), isGone(current)]).toEqual([
      true,
      false,
      false,
    ]);
  });

  it('silences everything, and reports nothing of what it gave up', () => {
    const { mixer, handlers } = createMixer();
    mixer.change('a', CUT);
    const old = sound(mixer);
    mixer.change('b', CUT);
    const current = sound(mixer);

    mixer.silence();

    expect([isGone(old), isGone(current)]).toEqual([true, true]);
    expect(mixer.getElement()).not.toBe(current);
    current.dispatchEvent(new Event('error'));
    expect(handlers.error).not.toHaveBeenCalled();
  });
});
