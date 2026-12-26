import type { AudioTrack } from '@db/audio-track';
import { getTrackDisplayName } from './getTrackDisplayName';
import { sortTracks } from './sortTracks';

export type HeldTrack = { id: string; name: string };

export const getVisibleTracks = (
  tracks: AudioTrack[],
  searchTerm: string,
  held: HeldTrack | null,
): AudioTrack[] => {
  const needle = searchTerm.toLowerCase();
  const getOrderingName = (track: AudioTrack): string =>
    track.id === held?.id ? held.name : getTrackDisplayName(track);
  const matching = tracks.filter(
    (track) =>
      track.id === held?.id ||
      getOrderingName(track).toLowerCase().includes(needle),
  );
  return sortTracks(matching, getOrderingName);
};
