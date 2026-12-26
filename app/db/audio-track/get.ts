import { getDatabase } from '../database';
import { assertValidId } from '../util';
import type { AudioTrack } from './types';

export const get = async (id: string): Promise<AudioTrack | null> => {
  assertValidId(id, 'audio track');

  const db = await getDatabase();
  const result = await db.select<AudioTrack[]>(
    'SELECT * FROM audio_tracks WHERE id = $1',
    [id],
  );

  return result[0] ?? null;
};
