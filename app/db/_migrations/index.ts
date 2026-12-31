import type { SqlDatabase } from '@platform';
import { initialSchemaMigration } from './1779321600000_initial_schema.ts';
import { seedTableConfigMigration } from './1780099200000_seed_table_config.ts';
import { initSystemMigration } from './1780575810242_init_system.ts';
import { addSettingsTableMigration } from './1782657640641_add_settings_table.ts';
import { addPairedDevicesTableMigration } from './1783763409778_add_paired_devices_table.ts';
import { addSyncInfrastructureMigration } from './1784365870026_add_sync_infrastructure.ts';
import { backfillSyncChangesMigration } from './1784896762609_backfill_sync_changes.ts';
import { addPinnedOrderMigration } from './1786002768594_add_pinned_order.ts';
import { addEncountersMigration } from './1786186021664_add_encounters.ts';
import { addTableConfigUniqueIndexMigration } from './1787825905519_add_table_config_unique_index.ts';
import { addBaseEntitiesMigration } from './1789304154994_add_base_entities.ts';
import { addBaseEntityContentSectionsMigration } from './1789743068849_add_base_entity_content_sections.ts';
import { addEncounterQueueAndLogMigration } from './1793213621920_add_encounter_queue_and_log.ts';
import { addEncounterCoverImageMigration } from './1793634141188_add_encounter_cover_image.ts';
import { addSessionStepCollapsedMigration } from './1794237574685_add_session_step_collapsed.ts';
import { addAudioTracksMigration } from './1798251553533_add_audio_tracks.ts';
import { addPlaylistsMigration } from './1798663192828_add_playlists.ts';
import { addPlaylistTracksMigration } from './1798664134557_add_playlist_tracks.ts';

export type Migration = {
  id: string;
  up: (db: SqlDatabase) => Promise<void>;
};

// eslint-disable-next-line local/no-unused-exports -- the db test support builds its in-memory database from this list
export const migrations: Migration[] = [
  initialSchemaMigration,
  seedTableConfigMigration,
  initSystemMigration,
  addSettingsTableMigration,
  addPairedDevicesTableMigration,
  addSyncInfrastructureMigration,
  backfillSyncChangesMigration,
  addPinnedOrderMigration,
  addEncountersMigration,
  addTableConfigUniqueIndexMigration,
  addBaseEntitiesMigration,
  addBaseEntityContentSectionsMigration,
  addEncounterQueueAndLogMigration,
  addEncounterCoverImageMigration,
  addSessionStepCollapsedMigration,
  addAudioTracksMigration,
  addPlaylistsMigration,
  addPlaylistTracksMigration,
];

// Equals the applied migration head after init; read here (not from the DB) to avoid an import cycle through database.ts.
export const migrationHead: string = migrations[migrations.length - 1].id;

// `beforeFirstPending` runs once, before the first pending migration, with the highest id in the ledger (`null` for an empty ledger); it is skipped when nothing is pending, and a rejection stops the run before any migration.
export const runMigrations = async (
  db: SqlDatabase,
  beforeFirstPending: (ledgerHead: string | null) => Promise<void>,
): Promise<void> => {
  await db.execute(`
    CREATE TABLE IF NOT EXISTS _migrations (
      id TEXT PRIMARY KEY,
      applied_at TEXT NOT NULL
    )
  `);

  const applied = await db.select<{ id: string }[]>(
    'SELECT id FROM _migrations ORDER BY id',
  );
  const appliedIds = new Set(applied.map((r) => r.id));

  const pending = migrations
    .filter((m) => !appliedIds.has(m.id))
    .sort((a, b) => a.id.localeCompare(b.id));
  if (pending.length === 0) return;

  await beforeFirstPending(applied.map((r) => r.id).at(-1) ?? null);

  // No BEGIN/COMMIT wrapper: tauri-plugin-sql checks out an arbitrary pooled connection per db.execute() call, so raw-SQL BEGIN/COMMIT sent across separate calls is not atomic (see app/db/CLAUDE.md — Migrations, and .claude/knowledge/tauri.md + sqlite.md for the verified mechanism). Every migration.up() must therefore be independently safe to resume after a partial failure.
  for (const migration of pending) {
    await migration.up(db);
    await db.execute(
      'INSERT INTO _migrations (id, applied_at) VALUES ($1, $2)',
      [migration.id, new Date().toISOString()],
    );
  }
};
