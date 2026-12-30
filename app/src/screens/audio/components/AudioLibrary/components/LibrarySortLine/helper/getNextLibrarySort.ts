import type { LibrarySort } from '@domain/audio-tracks';

// Newest first is what "Added" is chosen for.
export const getNextLibrarySort = (
  sort: LibrarySort,
  key: LibrarySort['key'],
): LibrarySort => {
  if (sort.key === key) {
    return { key, direction: sort.direction === 'asc' ? 'desc' : 'asc' };
  }
  return { key, direction: key === 'name' ? 'asc' : 'desc' };
};
