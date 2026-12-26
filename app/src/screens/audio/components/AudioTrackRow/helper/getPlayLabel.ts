export const getPlayLabel = (isPlayingTrack: boolean, name: string): string =>
  `${isPlayingTrack ? 'Pause' : 'Play'} ${name}`;
