import { getDatabase } from '../database';
import { assertValidId, buildUpdateQuery } from '../util';
import { audioTrackTable } from './schema';
import type { UpdateAudioTrackInput } from './types';

export const update = async (
  id: string,
  data: UpdateAudioTrackInput,
): Promise<void> => {
  assertValidId(id, 'audio track');

  const validated = audioTrackTable.updateSchema.parse(data);
  const db = await getDatabase();
  const { sql, values } = buildUpdateQuery('audio_tracks', id, validated);

  await db.execute(sql, values);
};
