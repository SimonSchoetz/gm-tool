import { getDatabase } from '../database';
import { buildAppendQuery, generateDbTimestamps, generateId } from '../util';

// Places the new playlist after the last one. Every other column takes its SQL default.
export const create = async (): Promise<string> => {
  const id = generateId();
  const { created_at, updated_at } = generateDbTimestamps();

  const { sql, values } = buildAppendQuery<{
    created_at: string;
    updated_at: string;
  }>('playlists', id, { created_at, updated_at }, null);

  const db = await getDatabase();
  await db.execute(sql, values);
  return id;
};
