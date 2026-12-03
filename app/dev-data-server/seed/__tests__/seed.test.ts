// @vitest-environment node
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import { runMigrations } from '../../../db/_migrations';
import {
  openTestDatabase,
  skipBackup,
  type TestDatabase,
} from '../../../db/__tests__/support/sqlite-test-database';
import { createTempDirectory } from '../../__tests__/support/tempDirectory';
import { readFixturePaths } from '../../fixtureCycle';
import { runSeed } from '../seed';

// The seed's own Vite server aliases `@platform` to seedPlatform.ts (seedDatabase.ts); this mock gives the db code the seed reaches the same module.
vi.mock('@platform', () => import('../seedPlatform'));

let db: TestDatabase;
let imagesDirectory: ReturnType<typeof createTempDirectory>;

// The seed runs once, on a fresh database migrated the way vitePlugin.ts migrates it, because db/database.ts caches the first database it loads.
beforeAll(async () => {
  db = openTestDatabase();
  imagesDirectory = createTempDirectory();
  await runMigrations(db, skipBackup);
  await runSeed({
    db,
    imagesDir: imagesDirectory.dir,
    fixturePaths: readFixturePaths(),
  });
});

afterAll(() => {
  imagesDirectory.remove();
});

describe('runSeed', () => {
  it('creates Seed Adventure, holding every seeded base entity, and three empty adventures', async () => {
    const adventures = await db.select<{ id: string; name: string }[]>(
      'SELECT id, name FROM adventures',
    );
    expect(adventures.map(({ name }) => name).sort()).toEqual([
      'Fourth Adventure',
      'Imageless Adventure',
      'Seed Adventure',
      'Third Adventure',
    ]);
    const seedAdventureId =
      adventures.find(({ name }) => name === 'Seed Adventure')?.id ?? null;

    const baseEntities = await db.select<
      { entity_type: string; name: string | null; adventure_id: string }[]
    >(
      'SELECT entity_type, name, adventure_id FROM base_entities ORDER BY entity_type, name',
    );
    expect(baseEntities).toEqual(
      [
        { entity_type: 'factions', name: 'Imageless Faction' },
        { entity_type: 'factions', name: 'Seed Faction' },
        { entity_type: 'foes', name: 'Nested Blocks Foe' },
        { entity_type: 'foes', name: 'No Stat Block Foe' },
        { entity_type: 'foes', name: 'Single Stat Block Foe' },
        { entity_type: 'foes', name: 'Two Stat Block Foe' },
        {
          entity_type: 'foes',
          name: 'UnbrokenNameFoeUnbrokenNameFoeUnbrokenNameFoeUnbrokenNameFoe',
        },
        { entity_type: 'items', name: 'Imageless Item' },
        { entity_type: 'items', name: 'Seed Item' },
        { entity_type: 'locations', name: 'Imageless Location' },
        { entity_type: 'locations', name: 'Seed Location' },
        { entity_type: 'npcs', name: null },
        { entity_type: 'npcs', name: 'Seed NPC' },
        { entity_type: 'pcs', name: 'Imageless PC' },
        { entity_type: 'pcs', name: 'Seed PC' },
      ].map((row) => ({ ...row, adventure_id: seedAdventureId })),
    );
  });
});
