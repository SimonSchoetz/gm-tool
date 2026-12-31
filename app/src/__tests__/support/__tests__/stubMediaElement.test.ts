import { describe, expect, it } from 'vitest';
import { stubMediaElement } from '../stubMediaElement';

describe('stubMediaElement', () => {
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

  it('addresses every element created, each with its own state, and reaches an earlier one', () => {
    const media = stubMediaElement();
    const first = new Audio();
    const second = new Audio();
    const ended: HTMLMediaElement[] = [];
    for (const audio of [first, second]) {
      audio.addEventListener('ended', () => ended.push(audio));
    }

    media.finish(media.elementAt(0));

    expect([media.elementAt(0), media.element()]).toEqual([first, second]);
    expect([first.ended, second.ended]).toEqual([true, false]);
    expect(ended).toEqual([first]);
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
