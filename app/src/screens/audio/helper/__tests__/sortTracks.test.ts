import { describe, expect, it } from 'vitest';
import { buildAudioTrack } from '@/__tests__/support/buildAudioTrack';
import { getTrackDisplayName } from '../getTrackDisplayName';
import { sortTracks } from '../sortTracks';

const namesOf = (names: (string | null)[]): (string | null)[] =>
  sortTracks(
    names.map((name, index) => buildAudioTrack({ id: `track-${index}`, name })),
    getTrackDisplayName,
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
    const sorted = sortTracks(
      [
        buildAudioTrack({ id: 'first', name: 'Song' }),
        buildAudioTrack({ id: 'second', name: 'song' }),
      ],
      getTrackDisplayName,
    );

    expect(sorted.map((track) => track.id)).toEqual(['first', 'second']);
  });
});
