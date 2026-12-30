// @vitest-environment node
import { describe, expect, it } from 'vitest';
import {
  DEFAULT_LIBRARY_SORT,
  sortLibraryTracks,
  type LibrarySort,
} from '../sortLibraryTracks';

const track = (name: string, created_at: string) => ({ name, created_at });

const TRACKS = [
  track('Track 10', '2026-01-02T00:00:00.000Z'),
  track('alpha', '2026-01-03T00:00:00.000Z'),
  track('Track 2', '2026-01-01T00:00:00.000Z'),
  track('Beta', '2026-01-02T00:00:00.000Z'),
];

const names = (sort: LibrarySort) =>
  sortLibraryTracks(TRACKS, sort, ({ name }) => name).map(({ name }) => name);

describe('sortLibraryTracks', () => {
  it('orders by name in either direction', () => {
    const ascending = ['alpha', 'Beta', 'Track 2', 'Track 10'];

    expect(names({ key: 'name', direction: 'asc' })).toEqual(ascending);
    expect(names({ key: 'name', direction: 'desc' })).toEqual(
      [...ascending].reverse(),
    );
  });

  it('is by name from A at first', () => {
    expect(names(DEFAULT_LIBRARY_SORT)[0]).toBe('alpha');
    expect(names(DEFAULT_LIBRARY_SORT).at(-1)).toBe('Track 10');
  });

  it('orders by the moment added in either direction, equal moments by name', () => {
    expect(names({ key: 'added', direction: 'asc' })).toEqual([
      'Track 2',
      'Beta',
      'Track 10',
      'alpha',
    ]);
    expect(names({ key: 'added', direction: 'desc' })).toEqual([
      'alpha',
      'Beta',
      'Track 10',
      'Track 2',
    ]);
  });
});
