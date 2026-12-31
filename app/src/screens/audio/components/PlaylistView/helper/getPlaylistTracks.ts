import type { AudioTrack } from '@db/audio-track';

export const getPlaylistTracks = (
  trackIds: string[],
  tracks: AudioTrack[],
): AudioTrack[] =>
  trackIds.flatMap((trackId) => tracks.filter(({ id }) => id === trackId));
