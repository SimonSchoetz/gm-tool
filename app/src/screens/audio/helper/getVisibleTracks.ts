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
  const asOrdered = tracks.map((track) =>
    track.id === held?.id ? { ...track, name: held.name } : track,
  );
  const matching = asOrdered.filter(
    (track) =>
      track.id === held?.id ||
      getTrackDisplayName(track).toLowerCase().includes(needle),
  );
  const byId = new Map(tracks.map((track) => [track.id, track]));
  return sortTracks(matching).map((track) => byId.get(track.id) ?? track);
};
