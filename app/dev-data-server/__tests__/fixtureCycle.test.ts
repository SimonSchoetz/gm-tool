// @vitest-environment node
import { readdirSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { createFixtureCycle } from '../fixtureCycle';

const FIXTURES_DIR = resolve(import.meta.dirname, '../fixtures/images');
const fixturePaths = readdirSync(FIXTURES_DIR)
  .sort()
  .map((name) => join(FIXTURES_DIR, name));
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
});
