import { sortTracks } from './sortTracks.ts';

export type LibrarySort = {
  key: 'name' | 'added';
  direction: 'asc' | 'desc';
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
  // Stable: tracks added at the same moment stay in the order of their names.
  return byName.sort((a, b) => sign * a.created_at.localeCompare(b.created_at));
};
