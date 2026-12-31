export const getDeleteTrackMessage = (playlistNames: string[]): string => {
  if (playlistNames.length === 0) {
    return 'The track will be deleted from the app.';
  }
  const last = playlistNames[playlistNames.length - 1];
  const names =
    playlistNames.length === 1
      ? last
      : `${playlistNames.slice(0, -1).join(', ')} and ${last}`;
  return `The track will be deleted from the app and removed from all playlists: ${names}.`;
};
