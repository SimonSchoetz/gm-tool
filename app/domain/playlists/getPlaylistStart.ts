import type { PlayablePlaylist, PlaylistPlace } from './types.ts';

// Where starting the playlist would begin; null without a track.
export const getPlaylistStart = (
  playlist: PlayablePlaylist,
): PlaylistPlace | null => {
  const first = playlist.trackIds.at(0) ?? null;
  if (first === null) return null;
  const { starts_with, resume_track_id, resume_position_ms } = playlist;
  if (
    starts_with === 'resume' &&
    resume_track_id !== null &&
    playlist.trackIds.includes(resume_track_id)
  ) {
    return { trackId: resume_track_id, seconds: resume_position_ms / 1000 };
  }
  return { trackId: first, seconds: 0 };
};
