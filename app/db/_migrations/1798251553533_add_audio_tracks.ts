import type { Migration } from './index.ts';

// Frozen copy of what db/audio-track/schema.ts's createTableSQL produced when this migration was frozen — a migration must never depend on a live schema module (see app/db/CLAUDE.md — Migrations). The table is in no sync registry and has no triggers: tracks stay on the device they were added on.
const CREATE_AUDIO_TRACKS_SQL = `
  CREATE TABLE IF NOT EXISTS audio_tracks (
    id TEXT PRIMARY KEY,
    name TEXT,
    file_extension TEXT NOT NULL,
    original_filename TEXT NOT NULL,
    file_size INTEGER NOT NULL,
    duration_ms INTEGER,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL
  )
`;

export const addAudioTracksMigration: Migration = {
  id: '1798251553533',
  up: async (db) => {
    await db.execute(CREATE_AUDIO_TRACKS_SQL);
  },
};
