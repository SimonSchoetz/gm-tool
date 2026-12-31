import type z from 'zod';
import type { playlistTable } from './schema';

export type Playlist = z.infer<typeof playlistTable.zodSchema>;
export type UpdatePlaylistInput = Pick<
  z.infer<typeof playlistTable.updateSchema>,
  | 'name'
  | 'color'
  | 'starts_with'
  | 'comes_in'
  | 'between_tracks'
  | 'shuffle'
  | 'repeat_mode'
>;
