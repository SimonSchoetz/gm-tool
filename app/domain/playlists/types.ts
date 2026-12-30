import type { RepeatMode } from '../audio-tracks';
import type { PLAYLIST_STARTS_WITH } from './playlistSettings.ts';

// A track of a playlist and the second in it.
export type PlaylistPlace = { trackId: string; seconds: number };

// What the player reads of a playlist.
export type PlayablePlaylist = {
  id: string;
  trackIds: string[];
  starts_with: (typeof PLAYLIST_STARTS_WITH)[number];
  shuffle: number;
  repeat_mode: RepeatMode;
  resume_track_id: string | null;
  resume_position_ms: number;
};
