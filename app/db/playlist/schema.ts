import { z } from 'zod';
import {
  PLAYLIST_BETWEEN,
  PLAYLIST_COMES_IN,
  PLAYLIST_STARTS_WITH,
  REPEAT_MODES,
} from '@domain';
import { defineTable } from '../util';

export const playlistTable = defineTable({
  name: 'playlists',
  columns: {
    id: { type: 'TEXT', primaryKey: true, zod: z.string() },
    name: { type: 'TEXT', zod: z.string().nullable() },
    color: {
      type: 'TEXT',
      notNull: true,
      default: "'57, 156, 187'",
      zod: z.string(),
    },
    sort_order: { type: 'INTEGER', notNull: true, zod: z.number() },
    starts_with: {
      type: 'TEXT',
      notNull: true,
      default: "'resume'",
      zod: z.enum(PLAYLIST_STARTS_WITH),
    },
    comes_in: {
      type: 'TEXT',
      notNull: true,
      default: "'crossfade'",
      zod: z.enum(PLAYLIST_COMES_IN),
    },
    between_tracks: {
      type: 'TEXT',
      notNull: true,
      default: "'crossfade'",
      zod: z.enum(PLAYLIST_BETWEEN),
    },
    shuffle: {
      type: 'INTEGER',
      notNull: true,
      default: '0',
      zod: z.number(),
    },
    repeat_mode: {
      type: 'TEXT',
      notNull: true,
      default: "'all'",
      zod: z.enum(REPEAT_MODES),
    },
    resume_track_id: { type: 'TEXT', zod: z.string().nullable() },
    resume_position_ms: {
      type: 'INTEGER',
      notNull: true,
      default: '0',
      zod: z.number(),
    },
    created_at: { type: 'TEXT', notNull: true, zod: z.string() },
    updated_at: { type: 'TEXT', notNull: true, zod: z.string() },
  },
});
