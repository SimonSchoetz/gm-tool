export const shownPlaylistName = (name: string | null): string =>
  name === null || name.trim() === '' ? 'Untitled Playlist' : name;
