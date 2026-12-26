import z from 'zod';
import type { AUDIO_FILE_EXTENSIONS } from '@domain';
import { audioTrackTable } from './schema';

export type AudioTrack = z.infer<typeof audioTrackTable.zodSchema>;
export type CreateAudioTrackInput = {
  filePath: string;
  extension: (typeof AUDIO_FILE_EXTENSIONS)[number];
  originalFilename: string;
  name: string;
  fileSize: number;
  durationMs: number | null;
};
// The name is the one column a track's owner edits; an emptied name is stored as typed.
export type UpdateAudioTrackInput = { name: string };
