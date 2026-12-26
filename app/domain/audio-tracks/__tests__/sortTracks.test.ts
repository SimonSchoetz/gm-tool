import { describe, expect, it } from 'vitest';
import { shownTrackName } from '../shownTrackName';
import { sortTracks } from '../sortTracks';

type Named = { id: string; name: string | null };

const sortByShownName = (tracks: Named[]): Named[] =>
  sortTracks(tracks, (track) => shownTrackName(track.name));

const namesOf = (names: (string | null)[]): (string | null)[] =>
  sortByShownName(
    names.map((name, index) => ({ id: `track-${index}`, name })),
  ).map((track) => track.name);

describe('sortTracks', () => {
  it('orders by name ignoring upper and lower case, with numbers in natural order', () => {
    expect(
      namesOf(['track 10', 'Track 2', 'tavern song', 'Zither', 'Track 1']),
    ).toEqual(['tavern song', 'Track 1', 'Track 2', 'track 10', 'Zither']);
  });

  it('orders an emptied or missing name as "Untitled Track"', () => {
    expect(namesOf(['Zither', '', 'Alpha', null, 'Untitled Tracks'])).toEqual([
      'Alpha',
      '',
      null,
      'Untitled Tracks',
      'Zither',
    ]);
  });

  it('keeps the read order of tracks whose names tie', () => {
    const sorted = sortByShownName([
      { id: 'first', name: 'Song' },
      { id: 'second', name: 'song' },
    ]);

    expect(sorted.map((track) => track.id)).toEqual(['first', 'second']);
  });
});
