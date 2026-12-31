export const MS_PER_SECOND = 1000;

export const getDurationSeconds = (
  playerDuration: number | null,
  storedDurationMs: number | null,
): number | null =>
  playerDuration ??
  (storedDurationMs === null ? null : storedDurationMs / MS_PER_SECOND);
