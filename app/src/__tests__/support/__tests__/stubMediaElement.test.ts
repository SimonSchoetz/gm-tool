import { afterEach, describe, expect, it, vi } from 'vitest';
import { stubMediaElement } from '../stubMediaElement';

describe('stubMediaElement', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('plays, pauses and reports the events of each, with a repeated pause silent', async () => {
    const media = stubMediaElement();
    const audio = new Audio();
    const events: string[] = [];
    for (const type of ['play', 'pause', 'ended', 'timeupdate', 'error']) {
      audio.addEventListener(type, () => events.push(type));
    }

    await audio.play();
    expect(audio.paused).toBe(false);
    audio.pause();
    audio.pause();
    expect(audio.paused).toBe(true);
    await audio.play();
    media.finishSilently();
    expect([audio.ended, audio.paused]).toEqual([true, false]);
    media.finish();
    expect([audio.ended, audio.paused]).toEqual([true, true]);
    media.fail();

    expect(events).toEqual([
      'play',
      'pause',
      'play',
      'timeupdate',
      'pause',
      'ended',
      'error',
    ]);
  });

  it('keeps a written position, which also leaves the end, and resets everything on load', () => {
    const media = stubMediaElement();
    const audio = new Audio();
    audio.load();
    media.finishSilently();

    audio.currentTime = 4;

    expect([audio.currentTime, audio.ended]).toEqual([4, false]);
    audio.load();
    expect([audio.currentTime, audio.paused, audio.duration]).toEqual([
      0,
      true,
      Number.NaN,
    ]);
  });
});
