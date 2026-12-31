import { getDatabase } from '../database';
import type { PlaylistTrack } from './types';

export const getAll = async (): Promise<PlaylistTrack[]> => {
  const db = await getDatabase();
  return db.select<PlaylistTrack[]>(
    'SELECT * FROM playlist_tracks ORDER BY sort_order, created_at, id',
  );
};
