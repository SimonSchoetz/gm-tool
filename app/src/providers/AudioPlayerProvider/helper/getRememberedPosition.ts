const PLAYING_STEP_SECONDS = 3;

export const getRememberedPosition = (
  isPlaying: boolean,
  position: number,
  seekedTo: number,
): number => {
  if (!isPlaying) return position;
  const step =
    Math.floor(position / PLAYING_STEP_SECONDS) * PLAYING_STEP_SECONDS;
  return Math.max(step, seekedTo);
};
