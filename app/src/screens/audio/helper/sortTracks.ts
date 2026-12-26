import type { AudioTrack } from '@db/audio-track';

const collator = new Intl.Collator(undefined, {
  numeric: true,
  sensitivity: 'accent',
});

export const sortTracks = (
  tracks: AudioTrack[],
  getName: (track: AudioTrack) => string,
): AudioTrack[] =>
  [...tracks].sort((a, b) => collator.compare(getName(a), getName(b)));
