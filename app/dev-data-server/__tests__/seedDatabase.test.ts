// @vitest-environment node
import { readdirSync } from 'node:fs';
import {
  describe,
  expect,
  it,
  onTestFinished,
  vi,
  type MockInstance,
} from 'vitest';
import { runMigrations } from '../../db/_migrations';
import {
  openTestDatabase,
  skipBackup,
} from '../../db/__tests__/support/sqlite-test-database';
import { readFixturePaths } from '../fixtureCycle';
import { seedDatabase } from '../seedDatabase';
import { createTempDirectory } from './support/tempDirectory';
import { resolveWebServerConfig } from './support/webServerConfig';

// A spy on the `close` of each seed server the unit creates, so a test can see that it was closed.
const closeSpies = vi.hoisted((): MockInstance[] => []);
vi.mock('vite', async (importOriginal) => {
  const actual = await importOriginal<typeof import('vite')>();
  return {
    ...actual,
    createServer: async (...args: Parameters<typeof actual.createServer>) => {
      const server = await actual.createServer(...args);
      closeSpies.push(vi.spyOn(server, 'close'));
      return server;
    },
  };
});

// The test starts the Vite server the seed runs in and runs every migration and the real seed: 2–4 seconds locally, past Vitest's 5-second default on a GitHub-hosted macOS runner.
describe('seedDatabase', { timeout: 30_000 }, () => {
  it('runs the seed on the given database through the app services, with `@platform` answering from that database and images folder', async () => {
    const db = openTestDatabase();
    await runMigrations(db, skipBackup);
    const imagesDirectory = createTempDirectory();
    onTestFinished(imagesDirectory.remove);
    const audioDirectory = createTempDirectory();
    onTestFinished(audioDirectory.remove);
    const context = {
      db,
      imagesDir: imagesDirectory.dir,
      audioDir: audioDirectory.dir,
      fixturePaths: readFixturePaths(),
    };

    await seedDatabase(context, await resolveWebServerConfig());

    expect(await db.select('SELECT name FROM adventures')).toContainEqual({
      name: 'Seed Adventure',
    });
    const imageRows = await db.select<unknown[]>('SELECT id FROM images');
    expect(imageRows).not.toHaveLength(0);
    expect(readdirSync(context.imagesDir)).toHaveLength(imageRows.length);
    expect(
      await db.select(
        "SELECT name FROM encounter_queue_items WHERE kind = 'event'",
      ),
    ).toContainEqual({ name: 'Seed Event' });
    expect(closeSpies).toHaveLength(1);
    expect(closeSpies[0]).toHaveBeenCalledTimes(1);
  });
});
