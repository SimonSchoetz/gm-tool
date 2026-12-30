import { getDatabase } from '../database';
import { assertValidId } from '../util';

// Takes the track out of this playlist only; the track itself and its place in other playlists stay.
export const remove = async (
  playlistId: string,
  trackId: string,
): Promise<void> => {
  assertValidId(playlistId, 'playlist');
  assertValidId(trackId, 'audio track');
  const db = await getDatabase();
  await db.execute(
    'DELETE FROM playlist_tracks WHERE playlist_id = $1 AND track_id = $2',
    [playlistId, trackId],
  );
};
