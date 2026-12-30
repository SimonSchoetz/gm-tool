import { getDatabase } from '../database';
import type { Playlist } from './types';

export const getAll = async (): Promise<Playlist[]> => {
  const db = await getDatabase();
  return db.select<Playlist[]>(
    'SELECT * FROM playlists ORDER BY sort_order, created_at, id',
  );
};
