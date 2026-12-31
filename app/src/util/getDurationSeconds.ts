import { MS_PER_SECOND } from '@domain/audio-tracks';

export const getDurationSeconds = (
  playerDuration: number | null,
  storedDurationMs: number | null,
): number | null =>
  playerDuration ??
  (storedDurationMs === null ? null : storedDurationMs / MS_PER_SECOND);
