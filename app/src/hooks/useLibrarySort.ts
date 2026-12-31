import { DEFAULT_LIBRARY_SORT } from '@domain/audio-tracks';
import { useSetting } from '@/data-access-layer';

export const useLibrarySort = () => {
  const { value, isLoaded, update } = useSetting('audioLibrarySort');
  return { sort: value ?? DEFAULT_LIBRARY_SORT, isLoaded, setSort: update };
};
