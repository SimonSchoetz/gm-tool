import type { LibrarySort } from '@domain/audio-tracks';

const DIRECTIONS = {
  name: { asc: 'A to Z', desc: 'Z to A' },
  added: { asc: 'oldest first', desc: 'newest first' },
} as const;

export const getSortLabel = (
  sort: LibrarySort,
  key: LibrarySort['key'],
): string =>
  sort.key === key
    ? `Sort by ${key}, ${DIRECTIONS[key][sort.direction]}`
    : `Sort by ${key}`;
