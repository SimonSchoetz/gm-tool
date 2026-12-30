import { useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { Plus as PlusIcon } from 'lucide-react';
import type { AudioTrack } from '@db/audio-track';
import { shownTrackName } from '@domain/audio-tracks';
import { SearchInput } from '@/components/SearchInput/SearchInput';
import { useAddAudioTracks, useAudioTracks } from '@/data-access-layer';
import { useLibrarySort } from '@/hooks/useLibrarySort';
import { AudioAddButton } from '../AudioAddButton/AudioAddButton';
import { AudioAddStatus } from '../AudioAddStatus/AudioAddStatus';
import { AudioTrackRow } from './components/AudioTrackRow';
import { LibrarySortLine } from './components/LibrarySortLine';
import {
  getFocusAfterDelete,
  type FocusTarget,
} from '../../helper/getFocusAfterDelete';
import {
  getVisibleTracks,
  type HeldTrack,
} from '../../helper/getVisibleTracks';
import './AudioLibrary.css';

export const AudioLibrary = () => {
  const { tracks, deleteTrack } = useAudioTracks();
  const {
    progress,
    failures,
    pickedTotal,
    isAdding,
    addTracks,
    dismissFailures,
  } = useAddAudioTracks(null);
  const { sort, setSort } = useLibrarySort();
  const [searchTerm, setSearchTerm] = useState('');
  const [heldTrack, setHeldTrack] = useState<HeldTrack | null>(null);
  const [focusTarget, setFocusTarget] = useState<FocusTarget | null>(null);
  const listRef = useRef<HTMLUListElement | null>(null);
  const leftByKeyRef = useRef(false);

  const hasTracks = tracks.length > 0;
  if (!hasTracks && searchTerm !== '') {
    setSearchTerm('');
  }
  const visibleTracks = getVisibleTracks(tracks, searchTerm, heldTrack, sort);
  const onFocusTaken = () => {
    setFocusTarget(null);
  };
  const plusIcon = <PlusIcon />;
  const addButton = (
    <AudioAddButton
      label='Add tracks'
      icon={plusIcon}
      progress={progress}
      isAdding={isAdding}
      onAdd={addTracks}
      takesFocus={focusTarget?.kind === 'add'}
      onFocusTaken={onFocusTaken}
    />
  );

  const deleteAndFocus = async (trackId: string) => {
    const target = getFocusAfterDelete(visibleTracks, trackId);
    await deleteTrack(trackId);
    setFocusTarget(target);
  };

  const onDelete = (trackId: string) => {
    void deleteAndFocus(trackId);
  };

  const onNameFocus = (track: AudioTrack) => {
    setHeldTrack({ id: track.id, name: shownTrackName(track.name) });
  };

  const onNameBlur = (trackId: string) => {
    setTimeout(() => {
      flushSync(() => {
        setHeldTrack((held) => (held?.id === trackId ? null : held));
      });
      const focused = document.activeElement;
      if (
        leftByKeyRef.current &&
        focused &&
        listRef.current?.contains(focused)
      ) {
        focused.scrollIntoView({ block: 'nearest' });
      }
    }, 0);
  };

  const onListKeyDown = (event: React.KeyboardEvent<HTMLUListElement>) => {
    leftByKeyRef.current = event.key === 'Tab';
  };

  const onListPointerDown = () => {
    leftByKeyRef.current = false;
  };

  return (
    <div className='audio-library'>
      {hasTracks && (
        <div className='audio-library-top-row'>
          <div className='audio-library-search'>
            <SearchInput onSearch={setSearchTerm} placeholder='Search tracks' />
          </div>
          {addButton}
        </div>
      )}
      <AudioAddStatus
        progress={progress}
        failures={failures}
        pickedTotal={pickedTotal}
        onDismiss={dismissFailures}
      />
      {hasTracks && <LibrarySortLine sort={sort} onSort={setSort} />}
      {hasTracks ? (
        <ul
          ref={listRef}
          className='audio-library-list scroll-edge-fade scroll-edge-fade--shadow-gutter'
          onKeyDown={onListKeyDown}
          onPointerDown={onListPointerDown}
        >
          {visibleTracks.map((track) => (
            <AudioTrackRow
              key={track.id}
              track={track}
              onNameFocus={onNameFocus}
              onNameBlur={onNameBlur}
              onDelete={onDelete}
              takesFocus={
                focusTarget?.kind === 'trash' &&
                focusTarget.trackId === track.id
              }
              onFocusTaken={onFocusTaken}
            />
          ))}
          {visibleTracks.length === 0 && (
            <li className='audio-library-no-results'>No results found</li>
          )}
        </ul>
      ) : (
        <div className='audio-library-empty'>
          <p>No tracks yet.</p>
          <p>MP3, M4A, AAC, WAV, FLAC and OGG files are copied into the app.</p>
          {addButton}
        </div>
      )}
    </div>
  );
};
