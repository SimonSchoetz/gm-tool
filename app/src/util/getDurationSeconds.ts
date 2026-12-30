const MS_PER_SECOND = 1000;

// The length the player knows, and the stored one until it knows it.
export const getDurationSeconds = (
  playerDuration: number | null,
  storedDurationMs: number | null,
): number | null =>
  playerDuration ??
  (storedDurationMs === null ? null : storedDurationMs / MS_PER_SECOND);
