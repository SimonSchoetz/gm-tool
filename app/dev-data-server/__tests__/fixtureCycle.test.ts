// @vitest-environment node
import { readdirSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { createFixtureCycle, readFixturePaths } from '../fixtureCycle';
import { AUDIO_FILE_EXTENSIONS } from '../../domain/audio-tracks';

const FIXTURES_DIR = resolve(import.meta.dirname, '../fixtures/images');
const AUDIO_FIXTURES_DIR = resolve(import.meta.dirname, '../fixtures/audio');
const fixturePaths = readdirSync(FIXTURES_DIR)
  .sort()
  .map((name) => join(FIXTURES_DIR, name));
const audioFixturePaths = readdirSync(AUDIO_FIXTURES_DIR).map((name) =>
  join(AUDIO_FIXTURES_DIR, name),
);
const [landscapePng, portraitJpg, squareWebp] = fixturePaths;

describe('createFixtureCycle', () => {
  it('returns the fixtures in file-name order, wrapping around', () => {
    const next = createFixtureCycle([squareWebp, landscapePng, portraitJpg]);
    const all = ['png', 'jpg', 'webp'];

    expect([next(all), next(all), next(all), next(all)]).toEqual([
      landscapePng,
      portraitJpg,
      squareWebp,
      landscapePng,
    ]);
  });

  it('hands out only the fixtures whose extension the dialog offers, so images and audio files stay apart', () => {
    const next = createFixtureCycle(readFixturePaths());

    const audioPicks = audioFixturePaths.map(() => next(AUDIO_FILE_EXTENSIONS));

    expect([...audioPicks].sort()).toEqual([...audioFixturePaths].sort());
    expect(next(['png'])).toBe(landscapePng);
  });
});

describe('readFixturePaths', () => {
  it('lists the committed image and audio fixtures', () => {
    expect([...readFixturePaths()].sort()).toEqual(
      [...fixturePaths, ...audioFixturePaths].sort(),
    );
  });
});
