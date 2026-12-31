import type { AudioTrack } from '@db/audio-track';
import {
  shownTrackName,
  sortLibraryTracks,
  type LibrarySort,
} from '@domain/audio-tracks';

export type HeldTrack = { id: string; name: string };

export const getVisibleTracks = (
  tracks: AudioTrack[],
  searchTerm: string,
  held: HeldTrack | null,
  sort: LibrarySort,
): AudioTrack[] => {
  const needle = searchTerm.toLowerCase();
  const getOrderingName = (track: AudioTrack): string =>
    track.id === held?.id ? held.name : shownTrackName(track.name);
  const matching = tracks.filter(
    (track) =>
      track.id === held?.id ||
      getOrderingName(track).toLowerCase().includes(needle),
  );
  return sortLibraryTracks(matching, sort, getOrderingName);
};
