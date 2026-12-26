import { useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import type { AudioTrack } from '@db/audio-track';
import { GlassPanel } from '@/components/GlassPanel/GlassPanel';
import { SearchInput } from '@/components/SearchInput/SearchInput';
import { useAddAudioTracks, useAudioTracks } from '@/data-access-layer';
import { AudioAddButton } from './components/AudioAddButton/AudioAddButton';
import { AudioAddNotice } from './components/AudioAddNotice/AudioAddNotice';
import { AudioTrackRow } from './components/AudioTrackRow/AudioTrackRow';
import { formatAddProgress } from './helper/formatAddProgress';
import {
  getFocusAfterDelete,
  type FocusTarget,
} from './helper/getFocusAfterDelete';
import { getTrackDisplayName } from './helper/getTrackDisplayName';
import { getVisibleTracks, type HeldTrack } from './helper/getVisibleTracks';
import './AudioScreen.css';

export const AudioScreen = () => {
  const { tracks, deleteTrack } = useAudioTracks();
  const {
    progress,
    failures,
    pickedTotal,
    isAdding,
    addTracks,
    dismissFailures,
  } = useAddAudioTracks();
  const [searchTerm, setSearchTerm] = useState('');
  const [heldTrack, setHeldTrack] = useState<HeldTrack | null>(null);
  const [focusTarget, setFocusTarget] = useState<FocusTarget | null>(null);
  const listRef = useRef<HTMLUListElement | null>(null);
  const leftByKeyRef = useRef(false);

  const hasTracks = tracks.length > 0;
  if (!hasTracks && searchTerm !== '') {
    setSearchTerm('');
  }
  const visibleTracks = getVisibleTracks(tracks, searchTerm, heldTrack);
  const progressText = formatAddProgress(progress) ?? '';
  const onFocusTaken = () => {
    setFocusTarget(null);
  };
  const addButton = (
    <AudioAddButton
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
    setHeldTrack({ id: track.id, name: getTrackDisplayName(track) });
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
    <GlassPanel className='audio-screen'>
      {hasTracks && (
        <div className='audio-screen-top-row'>
          <div className='audio-screen-search'>
            <SearchInput onSearch={setSearchTerm} placeholder='Search tracks' />
          </div>
          {addButton}
        </div>
      )}
      <div role='status' className='audio-screen-status'>
        <span className='audio-screen-progress'>{progressText}</span>
        {failures.length > 0 && (
          <AudioAddNotice
            failures={failures}
            pickedTotal={pickedTotal}
            onDismiss={dismissFailures}
          />
        )}
      </div>
      {hasTracks ? (
        <ul
          ref={listRef}
          className='audio-screen-list scroll-edge-fade scroll-edge-fade--shadow-gutter'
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
            <li className='audio-screen-no-results'>No results found</li>
          )}
        </ul>
      ) : (
        <div className='audio-screen-empty'>
          <p>No tracks yet.</p>
          <p>MP3, M4A, AAC, WAV, FLAC and OGG files are copied into the app.</p>
          {addButton}
        </div>
      )}
    </GlassPanel>
  );
};
