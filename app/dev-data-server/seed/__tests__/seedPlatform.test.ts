// @vitest-environment node
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { openSqliteDatabase } from '../../sqliteDatabase';

const seedContext = () => ({
  db: openSqliteDatabase(':memory:'),
  imagesDir: '/seed/images',
  fixturePaths: [],
});

describe('seedPlatform', () => {
  beforeEach(() => {
    vi.resetModules();
  });

  it("invoke answers from the dev data server's command table with the provided context", async () => {
    const { invoke, provideSeedContext } = await import('../seedPlatform');
    provideSeedContext(seedContext());

    await expect(
      invoke('get_image_url', { id: 'a', extension: 'png' }),
    ).resolves.toBe('/__dev-data/images/a.png');
  });
});
