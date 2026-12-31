import { ChevronUp as ChevronUpIcon } from 'lucide-react';
import type { LibrarySort } from '@domain/audio-tracks';
import { ActionContainer } from '@/components/ActionContainer/ActionContainer';
import { FCProps } from '@/types/fcProps.type';
import { cn } from '@/util/className';
import { getNextLibrarySort } from './helper/getNextLibrarySort';
import { getSortLabel } from './helper/getSortLabel';
import './LibrarySortLine.css';

type Props = { sort: LibrarySort; onSort: (sort: LibrarySort) => void };

const COLUMNS = [
  { key: 'name', text: 'Name' },
  { key: 'added', text: 'Added' },
] as const;

export const LibrarySortLine: FCProps<Props> = ({ sort, onSort }) => (
  <div className='library-sort-line'>
    {COLUMNS.map(({ key, text }) => {
      const isActive = sort.key === key;
      return (
        <ActionContainer
          key={key}
          type='button'
          className='library-sort-line-button'
          label={getSortLabel(sort, key)}
          aria-pressed={isActive}
          onClick={() => {
            onSort(getNextLibrarySort(sort, key));
          }}
        >
          <span>{text}</span>
          <ChevronUpIcon
            className={cn(
              'library-sort-line-chevron',
              !isActive && 'library-sort-line-chevron--inactive',
              isActive &&
                sort.direction === 'asc' &&
                'library-sort-line-chevron--ascending',
            )}
          />
        </ActionContainer>
      );
    })}
  </div>
);
