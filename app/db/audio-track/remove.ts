import { getDatabase } from '../database';
import { assertValidId } from '../util';

export const remove = async (id: string): Promise<void> => {
  assertValidId(id, 'audio track');
  const db = await getDatabase();
  await db.execute('DELETE FROM audio_tracks WHERE id = $1', [id]);
};
