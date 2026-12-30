import { z } from 'zod';
import { defineTable } from '../util';

export const playlistTrackTable = defineTable({
  name: 'playlist_tracks',
  columns: {
    id: { type: 'TEXT', primaryKey: true, zod: z.string() },
    playlist_id: {
      type: 'TEXT',
      notNull: true,
      foreignKey: { table: 'playlists', column: 'id', onDelete: 'CASCADE' },
      zod: z.string(),
    },
    track_id: {
      type: 'TEXT',
      notNull: true,
      foreignKey: { table: 'audio_tracks', column: 'id', onDelete: 'CASCADE' },
      zod: z.string(),
    },
    sort_order: { type: 'INTEGER', notNull: true, zod: z.number() },
    created_at: { type: 'TEXT', notNull: true, zod: z.string() },
    updated_at: { type: 'TEXT', notNull: true, zod: z.string() },
  },
});
