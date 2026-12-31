import { getDatabase } from '../database';
import { assertValidId, buildUpdateQuery } from '../util';
import { playlistTable } from './schema';
import type { UpdatePlaylistInput } from './types';

export const update = async (
  id: string,
  data: UpdatePlaylistInput,
): Promise<void> => {
  assertValidId(id, 'playlist');

  const validated = playlistTable.updateSchema.parse(data);
  const db = await getDatabase();
  const { sql, values } = buildUpdateQuery('playlists', id, validated);

  await db.execute(sql, values);
};
