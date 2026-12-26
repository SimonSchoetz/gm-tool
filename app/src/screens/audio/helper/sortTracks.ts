import type { AudioTrack } from '@db/audio-track';
import { getTrackDisplayName } from './getTrackDisplayName';

const collator = new Intl.Collator(undefined, {
  numeric: true,
  sensitivity: 'accent',
});

export const sortTracks = (tracks: AudioTrack[]): AudioTrack[] =>
  [...tracks].sort((a, b) =>
    collator.compare(getTrackDisplayName(a), getTrackDisplayName(b)),
  );
