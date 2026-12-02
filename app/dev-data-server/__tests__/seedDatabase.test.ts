// @vitest-environment node
import { readdirSync } from 'node:fs';
import type { ViteDevServer } from 'vite';
import { afterEach, describe, expect, it, vi, type MockInstance } from 'vitest';
import { runMigrations } from '../../db/_migrations';
import {
  openTestDatabase,
  skipBackup,
} from '../../db/__tests__/support/sqlite-test-database';
import { readFixturePaths } from '../fixtureCycle';
import { seedDatabase } from '../seedDatabase';
import type { SqliteDatabase } from '../sqliteDatabase';
import { createTempDirectory } from './support/tempDirectory';
import { resolveWebServerConfig } from './support/webServerConfig';

// A spy on the `close` of each seed server the unit creates, so a test can see that it was closed.
const closeSpies = vi.hoisted((): MockInstance[] => []);
// Each seed server the unit creates, so a test can read its resolved config.
const seedServers = vi.hoisted((): ViteDevServer[] => []);
vi.mock('vite', async (importOriginal) => {
  const actual = await importOriginal<typeof import('vite')>();
  return {
    ...actual,
    createServer: async (...args: Parameters<typeof actual.createServer>) => {
      const server = await actual.createServer(...args);
      closeSpies.push(vi.spyOn(server, 'close'));
      seedServers.push(server);
      return server;
    },
  };
});

// Every table the seed writes; the rows the migrations create themselves are outside the seed.
const SEEDED_TABLES = [
  'adventures',
  'base_entities',
  'base_entity_content_sections',
  'encounters',
  'encounter_queue_items',
  'encounter_log_entries',
  'sessions',
  'session_steps',
  'images',
] as const;

const imagesDirectories: ReturnType<typeof createTempDirectory>[] = [];

const seedContext = (db: SqliteDatabase) => {
  const imagesDirectory = createTempDirectory();
  imagesDirectories.push(imagesDirectory);
  return {
    db,
    imagesDir: imagesDirectory.dir,
    fixturePaths: readFixturePaths(),
  };
};

afterEach(() => {
  for (const imagesDirectory of imagesDirectories.splice(0)) {
    imagesDirectory.remove();
  }
});

// Every row of a freshly migrated and seeded database with all its columns but the timestamps, so an id that moved to another row shows.
const seededRows = async (): Promise<Record<string, unknown>[]> => {
  const db = openTestDatabase();
  await runMigrations(db, skipBackup);
  await seedDatabase(seedContext(db), await resolveWebServerConfig());
  const rows: Record<string, unknown>[] = [];
  for (const table of SEEDED_TABLES) {
    // `table` comes only from the fixed list above.
    const tableRows = await db.select<Record<string, unknown>[]>(
      `SELECT * FROM ${table} ORDER BY id`,
    );
    expect(tableRows).not.toHaveLength(0);
    for (const row of tableRows) {
      const timeless = Object.entries(row).filter(
        ([column]) => !column.endsWith('_at'),
      );
      rows.push({ table, ...Object.fromEntries(timeless) });
    }
  }
  return rows;
};

// Each test starts the Vite server the seed runs in and runs every migration and the real seed: 2–4 seconds locally, past Vitest's 5-second default on a GitHub-hosted macOS runner.
describe('seedDatabase', { timeout: 30_000 }, () => {
  it('runs the seed on the given database through the app services, with `@platform` answering from that database and images folder', async () => {
    const db = openTestDatabase();
    await runMigrations(db, skipBackup);
    const context = seedContext(db);

    await seedDatabase(context, await resolveWebServerConfig());

    // Shows that the seed wrote to this database; seed.test.ts pins what the seed writes.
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
    expect(closeSpies.at(-1)).toHaveBeenCalledTimes(1);
  });

  it('gives every seeded row the same id at every start, so a URL to a seeded entity survives a restart', async () => {
    const firstStart = await seededRows();
    const secondStart = await seededRows();

    expect(secondStart).toEqual(firstStart);
  });

  // Sharing the web server's cache folder makes each server re-optimize the other's dependencies at every start, because their configs differ.
  it('keeps the seed server out of the web server cache folder', async () => {
    const db = openTestDatabase();
    await runMigrations(db, skipBackup);
    const config = await resolveWebServerConfig();

    await seedDatabase(seedContext(db), config);

    expect(seedServers.at(-1)?.config.cacheDir).not.toBe(config.cacheDir);
  });

  it('rejects with the seed error and still closes its server when the seed fails', async () => {
    // A closed database fails the seed's first statement.
    const db = openTestDatabase();
    await db.close();

    await expect(
      seedDatabase(seedContext(db), await resolveWebServerConfig()),
    ).rejects.toThrow(
      /^Failed to create adventure: Error: database is not open$/,
    );
    expect(closeSpies.at(-1)).toHaveBeenCalledTimes(1);
  });
});
