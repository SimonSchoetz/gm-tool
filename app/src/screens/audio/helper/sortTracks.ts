import type { AudioTrack } from '@db/audio-track';
import { getTrackDisplayName } from './getTrackDisplayName';

const collator = new Intl.Collator(undefined, {
  numeric: true,
  sensitivity: 'accent',
});

// Ties keep the order the tracks were read in, since Array.prototype.sort is stable.
export const sortTracks = (tracks: AudioTrack[]): AudioTrack[] =>
  [...tracks].sort((a, b) =>
    collator.compare(getTrackDisplayName(a), getTrackDisplayName(b)),
  );
