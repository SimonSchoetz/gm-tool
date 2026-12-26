import type { AudioTrack } from '@db/audio-track';

export type FocusTarget = { kind: 'trash'; trackId: string } | { kind: 'add' };

// The next shown row's trash icon, else the previous one's, else "Add tracks".
export const getFocusAfterDelete = (
  shownTracks: AudioTrack[],
  deletedId: string,
): FocusTarget => {
  const index = shownTracks.findIndex((track) => track.id === deletedId);
  const next = shownTracks.at(index + 1) ?? null;
  const previous = index > 0 ? shownTracks[index - 1] : null;
  const neighbour = next ?? previous;
  return neighbour === null
    ? { kind: 'add' }
    : { kind: 'trash', trackId: neighbour.id };
};
