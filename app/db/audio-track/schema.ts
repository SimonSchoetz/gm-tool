import { z } from 'zod';
import { AUDIO_FILE_EXTENSIONS } from '@domain';
import { defineTable } from '../util';

export const audioTrackTable = defineTable({
  name: 'audio_tracks',
  columns: {
    id: {
      type: 'TEXT',
      primaryKey: true,
      zod: z.string(),
    },
    name: {
      type: 'TEXT',
      zod: z.string().nullable(),
    },
    file_extension: {
      type: 'TEXT',
      notNull: true,
      zod: z.enum(AUDIO_FILE_EXTENSIONS),
    },
    original_filename: {
      type: 'TEXT',
      notNull: true,
      zod: z.string(),
    },
    file_size: {
      type: 'INTEGER',
      notNull: true,
      zod: z.number(),
    },
    duration_ms: {
      type: 'INTEGER',
      zod: z.number().nullable(),
    },
    created_at: {
      type: 'TEXT',
      notNull: true,
      zod: z.string(),
    },
    updated_at: {
      type: 'TEXT',
      notNull: true,
      zod: z.string(),
    },
  },
});
