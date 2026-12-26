import type { AudioTrack } from '@db/audio-track';
import { shownTrackName } from '@domain/audio-tracks';

type NameView = {
  text: string;
  look: 'empty' | 'failed' | null;
  // What the live region says: a failure only.
  announcement: string;
};

export const getNameView = (
  track: Pick<AudioTrack, 'name'> | null,
  hasFailed: boolean,
): NameView => {
  if (track === null) {
    return { text: 'No track playing', look: 'empty', announcement: '' };
  }
  const name = shownTrackName(track.name);
  if (hasFailed) {
    const text = `Could not play ${name}`;
    return { text, look: 'failed', announcement: text };
  }
  return { text: name, look: null, announcement: '' };
};
