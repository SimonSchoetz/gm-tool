// @vitest-environment node
import { readdirSync } from 'node:fs';
import { describe, expect, it, onTestFinished, vi } from 'vitest';
import { runMigrations } from '../../../db/_migrations';
import {
  openTestDatabase,
  skipBackup,
} from '../../../db/__tests__/support/sqlite-test-database';
import { createTempDirectory } from '../../__tests__/support/tempDirectory';
import { readFixturePaths } from '../../fixtureCycle';
import { runSeed } from '../seed';

// The seed's own Vite server aliases `@platform` to seedPlatform.ts (seedDatabase.ts); this mock gives the db code the seed reaches the same module.
vi.mock('@platform', () => import('../seedPlatform'));

describe('runSeed', () => {
  it('creates Seed Adventure, holding every seeded base entity, three empty adventures, the audio tracks Tavern Song, Track 10, Track 2, rain and a long-named one with their files, and two playlists of them', async () => {
    const db = openTestDatabase();
    const imagesDirectory = createTempDirectory();
    onTestFinished(imagesDirectory.remove);
    const audioDirectory = createTempDirectory();
    onTestFinished(audioDirectory.remove);
    await runMigrations(db, skipBackup);
    await runSeed({
      db,
      imagesDir: imagesDirectory.dir,
      audioDir: audioDirectory.dir,
      fixturePaths: readFixturePaths(),
    });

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

    const tracks = await db.select<
      {
        id: string;
        name: string;
        duration_ms: number;
        file_extension: string;
      }[]
    >(
      'SELECT id, name, duration_ms, file_extension FROM audio_tracks ORDER BY name',
    );
    expect(
      tracks.map(({ name, duration_ms }) => ({ name, duration_ms })),
    ).toEqual([
      {
        name: 'Campfire crackling by the old mill while the rain falls on the roof',
        duration_ms: 65000,
      },
      { name: 'Tavern Song', duration_ms: 3000 },
      { name: 'Track 10', duration_ms: 10000 },
      { name: 'Track 2', duration_ms: 2000 },
      { name: 'rain', duration_ms: 20000 },
    ]);
    expect(readdirSync(audioDirectory.dir).sort()).toEqual(
      tracks.map(({ id, file_extension }) => `${id}.${file_extension}`).sort(),
    );

    const members = await db.select<{ playlist: string; track: string }[]>(
      'SELECT playlists.name AS playlist, audio_tracks.name AS track FROM playlist_tracks JOIN playlists ON playlists.id = playlist_id JOIN audio_tracks ON audio_tracks.id = track_id ORDER BY playlists.sort_order, playlist_tracks.sort_order',
    );
    expect(members).toEqual([
      {
        playlist: 'Seed Exploration',
        track:
          'Campfire crackling by the old mill while the rain falls on the roof',
      },
      { playlist: 'Seed Exploration', track: 'rain' },
      { playlist: 'Seed Combat', track: 'Tavern Song' },
      { playlist: 'Seed Combat', track: 'Track 10' },
    ]);
  });
});
