import type { AudioTrack } from '@db/audio-track';
import { formatDuration } from '@/util/formatDuration';

export const getPlaylistSummary = (tracks: AudioTrack[]): string => {
  const count = tracks.length === 1 ? '1 track' : `${tracks.length} tracks`;
  const totalMs = tracks.reduce(
    (total, { duration_ms }) => total + (duration_ms ?? 0),
    0,
  );
  return `${count} · ${formatDuration(totalMs)}`;
};
