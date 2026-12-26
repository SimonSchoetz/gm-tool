const STEP_SECONDS = 5;

const DIRECTIONS: Partial<Record<string, number>> = {
  ArrowLeft: -1,
  ArrowDown: -1,
  ArrowRight: 1,
  ArrowUp: 1,
};

// Where an arrow key on the position line jumps to; null for any other key or an unknown duration.
export const getArrowSeek = (
  key: string,
  position: number,
  duration: number | null,
): number | null => {
  const direction = DIRECTIONS[key] ?? null;
  if (direction === null || duration === null) return null;
  return Math.min(Math.max(position + direction * STEP_SECONDS, 0), duration);
};
