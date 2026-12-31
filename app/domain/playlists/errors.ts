type PlaylistLoadError = Error & { name: 'PlaylistLoadError' };
export const playlistLoadError = (cause?: unknown): PlaylistLoadError => {
  const error = new Error(
    `Failed to load playlists: ${String(cause)}`,
  ) as PlaylistLoadError;
  error.name = 'PlaylistLoadError';
  return error;
};

type PlaylistCreateError = Error & { name: 'PlaylistCreateError' };
export const playlistCreateError = (cause?: unknown): PlaylistCreateError => {
  const error = new Error(
    `Failed to create playlist: ${String(cause)}`,
  ) as PlaylistCreateError;
  error.name = 'PlaylistCreateError';
  return error;
};

type PlaylistUpdateError = Error & { name: 'PlaylistUpdateError' };
export const playlistUpdateError = (
  id: string,
  cause?: unknown,
): PlaylistUpdateError => {
  const error = new Error(
    `Failed to update playlist ${id}: ${String(cause)}`,
  ) as PlaylistUpdateError;
  error.name = 'PlaylistUpdateError';
  return error;
};

type PlaylistReorderError = Error & { name: 'PlaylistReorderError' };
export const playlistReorderError = (cause?: unknown): PlaylistReorderError => {
  const error = new Error(
    `Failed to reorder playlists: ${String(cause)}`,
  ) as PlaylistReorderError;
  error.name = 'PlaylistReorderError';
  return error;
};

type PlaylistDeleteError = Error & { name: 'PlaylistDeleteError' };
export const playlistDeleteError = (
  id: string,
  cause?: unknown,
): PlaylistDeleteError => {
  const error = new Error(
    `Failed to delete playlist ${id}: ${String(cause)}`,
  ) as PlaylistDeleteError;
  error.name = 'PlaylistDeleteError';
  return error;
};
