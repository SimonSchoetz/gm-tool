import type { PlaylistWithTracks } from '@services/playlistService';

export const buildPlaylist = (
  overrides: Partial<PlaylistWithTracks> = {},
): PlaylistWithTracks => ({
  trackIds: [],
  id: 'playlist-1',
  name: 'Exploration',
  color: '57, 156, 187',
  sort_order: 0,
  starts_with: 'resume',
  comes_in: 'crossfade',
  between_tracks: 'crossfade',
  shuffle: 0,
  repeat_mode: 'all',
  resume_track_id: null,
  resume_position_ms: 0,
  created_at: '',
  updated_at: '',
  ...overrides,
});
