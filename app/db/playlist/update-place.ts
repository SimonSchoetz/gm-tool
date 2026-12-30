import { getDatabase } from '../database';
import { assertValidId } from '../util';

// Only the two resume columns: the place moves while music plays and is no edit of the playlist.
export const updatePlace = async (
  id: string,
  resumeTrackId: string | null,
  resumePositionMs: number,
): Promise<void> => {
  assertValidId(id, 'playlist');

  const db = await getDatabase();

  await db.execute(
    'UPDATE playlists SET resume_track_id = $1, resume_position_ms = $2 WHERE id = $3',
    [resumeTrackId, resumePositionMs, id],
  );
};
