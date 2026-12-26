import { getDatabase } from '../database';
import { get } from './get';
import { pendingIdsSchema } from './schema';

// Add and remove each merge with the stored list in one SQL statement, so two flows running at once cannot overwrite each other's ids with a list read before the other wrote.

export const getPendingIds = async (key: string): Promise<string[]> => {
  const raw = await get(key);
  if (raw === null) return [];
  return pendingIdsSchema.parse(JSON.parse(raw));
};

export const addPendingIds = async (
  key: string,
  ids: string[],
): Promise<void> => {
  if (ids.length === 0) return;
  const db = await getDatabase();
  await db.execute(
    `INSERT INTO _system (id, value) VALUES ($1, $2)
     ON CONFLICT(id) DO UPDATE SET value = (
       SELECT json_group_array(value) FROM (
         SELECT value FROM json_each(_system.value)
         UNION
         SELECT value FROM json_each(excluded.value)
       )
     )`,
    [key, JSON.stringify(ids)],
  );
};

export const removePendingIds = async (
  key: string,
  ids: string[],
): Promise<void> => {
  const db = await getDatabase();
  await db.execute(
    `UPDATE _system SET value = (
       SELECT json_group_array(value) FROM json_each(_system.value)
       WHERE value NOT IN (SELECT value FROM json_each($2))
     )
     WHERE id = $1`,
    [key, JSON.stringify(ids)],
  );
};
