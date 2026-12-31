import type { AudioTrack } from '@db/audio-track';

export type FocusTarget =
  { kind: 'row'; trackId: string } | { kind: 'fallback' };

export const getFocusAfterRemoval = (
  shownTracks: AudioTrack[],
  removedId: string,
): FocusTarget => {
  const index = shownTracks.findIndex((track) => track.id === removedId);
  const next = shownTracks.at(index + 1) ?? null;
  const previous = index > 0 ? shownTracks[index - 1] : null;
  const neighbour = next ?? previous;
  return neighbour === null
    ? { kind: 'fallback' }
    : { kind: 'row', trackId: neighbour.id };
};
