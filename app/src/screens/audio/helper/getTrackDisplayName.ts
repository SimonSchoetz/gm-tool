import type { AudioTrack } from '@db/audio-track';

export const getTrackDisplayName = (track: AudioTrack): string =>
  track.name === null || track.name.trim() === ''
    ? 'Untitled Track'
    : track.name;
