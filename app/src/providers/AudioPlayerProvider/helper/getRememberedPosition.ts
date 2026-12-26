const PLAYING_STEP_SECONDS = 3;

// While playing the position is written in steps, so that playback does not write all the time; a jump is kept as it is.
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
