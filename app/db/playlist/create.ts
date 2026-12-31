import { getDatabase } from '../database';
import { buildAppendQuery, generateDbTimestamps, generateId } from '../util';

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
