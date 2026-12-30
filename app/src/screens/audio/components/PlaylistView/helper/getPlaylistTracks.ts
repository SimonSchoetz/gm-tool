import type { AudioTrack } from '@db/audio-track';

// The playlist's tracks in play order. An id whose track the track list no longer holds, or does not yet hold, is left out.
export const getPlaylistTracks = (
  trackIds: string[],
  tracks: AudioTrack[],
): AudioTrack[] =>
  trackIds.flatMap((trackId) => tracks.filter(({ id }) => id === trackId));
