import { getDatabase } from '../database';
import type { AudioTrack } from './types';

export const getAll = async (): Promise<AudioTrack[]> => {
  const db = await getDatabase();
  return db.select<AudioTrack[]>(
    'SELECT * FROM audio_tracks ORDER BY created_at, id',
  );
};
