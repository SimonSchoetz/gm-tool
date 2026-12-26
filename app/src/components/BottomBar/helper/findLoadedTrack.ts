import type { AudioTrack } from '@db/audio-track';

export const findLoadedTrack = (
  tracks: AudioTrack[],
  loadedTrackId: string | null,
): AudioTrack | null =>
  tracks.find((track) => track.id === loadedTrackId) ?? null;
