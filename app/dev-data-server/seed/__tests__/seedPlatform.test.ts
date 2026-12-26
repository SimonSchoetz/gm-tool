// @vitest-environment node
import { describe, expect, it } from 'vitest';
import { openSqliteDatabase } from '../../sqliteDatabase';
import { invoke, provideSeedContext } from '../seedPlatform';

describe('seedPlatform', () => {
  it("invoke answers from the dev data server's command table with the provided context", async () => {
    provideSeedContext({
      db: openSqliteDatabase(':memory:'),
      imagesDir: '/seed/images',
      audioDir: '/seed/audio',
      fixturePaths: [],
    });

    await expect(
      invoke('get_image_url', { id: 'a', extension: 'png' }),
    ).resolves.toBe('/__dev-data/images/a.png');
  });
});
