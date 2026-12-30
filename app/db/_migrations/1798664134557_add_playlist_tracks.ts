import type { Migration } from './index.ts';

// Frozen copy of what db/playlist-track/schema.ts's createTableSQL produced when this migration was frozen — a migration must never depend on a live schema module (see app/db/CLAUDE.md — Migrations). The table is in no sync registry: playlists stay on the device they were made on.
const CREATE_PLAYLIST_TRACKS_SQL = `
  CREATE TABLE IF NOT EXISTS playlist_tracks (
    id TEXT PRIMARY KEY,
    playlist_id TEXT NOT NULL,
    track_id TEXT NOT NULL,
    sort_order INTEGER NOT NULL,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL,
    FOREIGN KEY (playlist_id) REFERENCES playlists(id) ON DELETE CASCADE,
    FOREIGN KEY (track_id) REFERENCES audio_tracks(id) ON DELETE CASCADE
  )
`;

// A track is in a playlist at most once; db/playlist-track/create.ts names these columns in its ON CONFLICT target.
const CREATE_MEMBERSHIP_INDEX_SQL = `
  CREATE UNIQUE INDEX IF NOT EXISTS idx_playlist_tracks_membership
  ON playlist_tracks (playlist_id, track_id)
`;

// When a row leaves a playlist, by removal or because its track was deleted from the library, a playlist that was to resume on that track resumes on the one that followed it, from its start.
const CREATE_MOVE_RESUME_TRIGGER_SQL = `
  CREATE TRIGGER IF NOT EXISTS trg_playlist_tracks_move_resume
  AFTER DELETE ON playlist_tracks
  BEGIN
    UPDATE playlists
    SET resume_track_id = (
          SELECT track_id FROM playlist_tracks
          WHERE playlist_id = OLD.playlist_id AND sort_order > OLD.sort_order
          ORDER BY sort_order
          LIMIT 1
        ),
        resume_position_ms = 0
    WHERE id = OLD.playlist_id AND resume_track_id = OLD.track_id;
  END
`;

export const addPlaylistTracksMigration: Migration = {
  id: '1798664134557',
  up: async (db) => {
    await db.execute(CREATE_PLAYLIST_TRACKS_SQL);
    await db.execute(CREATE_MEMBERSHIP_INDEX_SQL);
    await db.execute(CREATE_MOVE_RESUME_TRIGGER_SQL);
  },
};
