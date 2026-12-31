import { MS_PER_SECOND } from '../audio-tracks/index.ts';
import type { PlayablePlaylist, PlaylistPlace } from './types.ts';

export const getResumeColumns = (
  place: PlaylistPlace | null,
): Pick<PlayablePlaylist, 'resume_track_id' | 'resume_position_ms'> => ({
  resume_track_id: place?.trackId ?? null,
  resume_position_ms: Math.round((place?.seconds ?? 0) * MS_PER_SECOND),
});
