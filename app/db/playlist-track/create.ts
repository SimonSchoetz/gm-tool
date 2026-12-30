import { getDatabase } from '../database';
import { generateDbTimestamps, generateId } from '../util';

// Appends the track after the playlist's last one. One statement, so it does nothing when the playlist is gone or already holds the track, also when that happens between a caller's reading and this write.
export const create = async (
  playlistId: string,
  trackId: string,
): Promise<void> => {
  const { created_at, updated_at } = generateDbTimestamps();

  const db = await getDatabase();
  await db.execute(
    'INSERT INTO playlist_tracks (id, playlist_id, track_id, sort_order, created_at, updated_at) SELECT $1, $2, $3, (SELECT COALESCE(MAX(sort_order), -1) + 1 FROM playlist_tracks WHERE playlist_id = $2), $4, $5 WHERE EXISTS (SELECT 1 FROM playlists WHERE id = $2) ON CONFLICT (playlist_id, track_id) DO NOTHING',
    [generateId(), playlistId, trackId, created_at, updated_at],
  );
};
