import { useState } from 'react';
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

  const hasTracks = tracks.length > 0;
  // With no track the search field is not shown, so a term typed earlier is dropped here and a new list starts unfiltered. React's "adjust state during render" form, as `useSyncedInputValue` uses.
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

  // The target is chosen from the rows shown now and takes the focus once the deleted row has left the list, which is also after the dialog has let go of the focus.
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

  // Released one task after the blur, never in the blur handler: the next control has to hold the focus before the row moves, or the keyboard focus is lost. Only when the held row is still the one that blurred: a focus moved to another row's field has already replaced it.
  const onNameBlur = (trackId: string) => {
    setTimeout(() => {
      setHeldTrack((held) => (held?.id === trackId ? null : held));
    }, 0);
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
        <ul className='audio-screen-list scroll-edge-fade scroll-edge-fade--shadow-gutter'>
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
