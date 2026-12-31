import type z from 'zod';
import type { playlistTrackTable } from './schema';

export type PlaylistTrack = z.infer<typeof playlistTrackTable.zodSchema>;
