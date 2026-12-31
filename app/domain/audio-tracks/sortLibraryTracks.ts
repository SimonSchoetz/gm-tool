import { sortTracks } from './sortTracks.ts';

export const LIBRARY_SORT_KEYS = ['name', 'added'] as const;
export const SORT_DIRECTIONS = ['asc', 'desc'] as const;

export type LibrarySort = {
  key: (typeof LIBRARY_SORT_KEYS)[number];
  direction: (typeof SORT_DIRECTIONS)[number];
};

export const DEFAULT_LIBRARY_SORT: LibrarySort = {
  key: 'name',
  direction: 'asc',
};

export const sortLibraryTracks = <T extends { created_at: string }>(
  tracks: T[],
  { key, direction }: LibrarySort,
  getName: (track: T) => string,
): T[] => {
  const byName = sortTracks(tracks, getName);
  const sign = direction === 'asc' ? 1 : -1;
  if (key === 'name') return sign === 1 ? byName : byName.reverse();
  return byName.sort((a, b) => sign * a.created_at.localeCompare(b.created_at));
};
