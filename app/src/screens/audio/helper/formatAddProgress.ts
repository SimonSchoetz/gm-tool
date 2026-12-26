export const formatAddProgress = (
  progress: { current: number; total: number } | null,
): string | null =>
  progress === null ? null : `Adding ${progress.current} of ${progress.total}…`;
