export const getProgressPercent = (
  position: number,
  durationSeconds: number | null,
): number =>
  durationSeconds === null || durationSeconds === 0
    ? 0
    : (Math.min(position, durationSeconds) / durationSeconds) * 100;
