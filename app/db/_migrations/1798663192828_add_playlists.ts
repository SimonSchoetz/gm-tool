import type { Migration } from './index.ts';

// Frozen copy of what db/playlist/schema.ts's createTableSQL produced when this migration was frozen — a migration must never depend on a live schema module (see app/db/CLAUDE.md — Migrations). The table is in no sync registry and has no triggers: playlists stay on the device they were made on.
const CREATE_PLAYLISTS_SQL = `
  CREATE TABLE IF NOT EXISTS playlists (
    id TEXT PRIMARY KEY,
    name TEXT,
    color TEXT NOT NULL DEFAULT '57, 156, 187',
    sort_order INTEGER NOT NULL,
    starts_with TEXT NOT NULL DEFAULT 'resume',
    comes_in TEXT NOT NULL DEFAULT 'crossfade',
    between_tracks TEXT NOT NULL DEFAULT 'crossfade',
    shuffle INTEGER NOT NULL DEFAULT 0,
    repeat_mode TEXT NOT NULL DEFAULT 'all',
    resume_track_id TEXT,
    resume_position_ms INTEGER NOT NULL DEFAULT 0,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL
  )
`;

export const addPlaylistsMigration: Migration = {
  id: '1798663192828',
  up: async (db) => {
    await db.execute(CREATE_PLAYLISTS_SQL);
  },
};
