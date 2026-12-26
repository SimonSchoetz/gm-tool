import { invoke } from '@platform';
import { buildCreateQuery, generateDbTimestamps } from '../util';
import { getDatabase } from '../database';
import type { CreateAudioTrackInput } from './types';

// The caller supplies the id (generateAudioTrackId), so it can record the track before its file is written (services/audioTrackService.ts). The file is copied first and the row inserted after it, so no row ever names a missing file.
export const create = async (
  input: CreateAudioTrackInput,
  id: string,
): Promise<string> => {
  await invoke('save_audio', {
    sourcePath: input.filePath,
    id,
    extension: input.extension,
  });

  const { created_at, updated_at } = generateDbTimestamps();

  const db = await getDatabase();

  const { sql, values } = buildCreateQuery<{
    name: string;
    file_extension: string;
    original_filename: string;
    file_size: number;
    duration_ms?: number;
    created_at: string;
    updated_at: string;
  }>('audio_tracks', id, {
    name: input.name,
    file_extension: input.extension,
    original_filename: input.originalFilename,
    file_size: input.fileSize,
    ...(input.durationMs === null ? {} : { duration_ms: input.durationMs }),
    created_at,
    updated_at,
  });
  await db.execute(sql, values);

  return id;
};
