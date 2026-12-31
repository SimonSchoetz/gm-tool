import { formatDuration } from '@/util/formatDuration';

export const getTrackNote = (
  isMember: boolean,
  durationMs: number | null,
): string => (isMember ? 'in the playlist' : formatDuration(durationMs));
