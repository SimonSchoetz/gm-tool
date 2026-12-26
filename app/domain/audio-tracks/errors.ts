type AudioTrackLoadError = Error & { name: 'AudioTrackLoadError' };
export const audioTrackLoadError = (cause?: unknown): AudioTrackLoadError => {
  const error = new Error(
    `Failed to load audio tracks: ${String(cause)}`,
  ) as AudioTrackLoadError;
  error.name = 'AudioTrackLoadError';
  return error;
};

type AudioTrackPickError = Error & { name: 'AudioTrackPickError' };
export const audioTrackPickError = (cause?: unknown): AudioTrackPickError => {
  const error = new Error(
    `Failed to pick audio files: ${String(cause)}`,
  ) as AudioTrackPickError;
  error.name = 'AudioTrackPickError';
  return error;
};

type AudioTrackDeleteError = Error & { name: 'AudioTrackDeleteError' };
export const audioTrackDeleteError = (
  cause?: unknown,
): AudioTrackDeleteError => {
  const error = new Error(
    `Failed to delete audio track: ${String(cause)}`,
  ) as AudioTrackDeleteError;
  error.name = 'AudioTrackDeleteError';
  return error;
};

type AudioTrackUpdateError = Error & { name: 'AudioTrackUpdateError' };
export const audioTrackUpdateError = (
  cause?: unknown,
): AudioTrackUpdateError => {
  const error = new Error(
    `Failed to update audio track: ${String(cause)}`,
  ) as AudioTrackUpdateError;
  error.name = 'AudioTrackUpdateError';
  return error;
};

type AudioTrackUrlError = Error & { name: 'AudioTrackUrlError' };
export const audioTrackUrlError = (
  id: string,
  cause?: unknown,
): AudioTrackUrlError => {
  const error = new Error(
    `Failed to load audio track URL ${id}: ${String(cause)}`,
  ) as AudioTrackUrlError;
  error.name = 'AudioTrackUrlError';
  return error;
};
