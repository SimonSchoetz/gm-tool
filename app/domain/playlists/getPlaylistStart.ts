import { MS_PER_SECOND } from '../audio-tracks/index.ts';
import type { PlayablePlaylist, PlaylistPlace } from './types.ts';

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
    return {
      trackId: resume_track_id,
      seconds: resume_position_ms / MS_PER_SECOND,
    };
  }
  return { trackId: first, seconds: 0 };
};
