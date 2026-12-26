import { GlassPanel } from '@/components/GlassPanel/GlassPanel';
import { useAddAudioTracks, useAudioTracks } from '@/data-access-layer';
import { AudioAddButton } from './components/AudioAddButton/AudioAddButton';
import { AudioAddNotice } from './components/AudioAddNotice/AudioAddNotice';
import { AudioTrackRow } from './components/AudioTrackRow/AudioTrackRow';
import { formatAddProgress } from './helper/formatAddProgress';
import { sortTracks } from './helper/sortTracks';
import './AudioScreen.css';

export const AudioScreen = () => {
  const { tracks } = useAudioTracks();
  const {
    progress,
    failures,
    pickedTotal,
    isAdding,
    addTracks,
    dismissFailures,
  } = useAddAudioTracks();

  const sortedTracks = sortTracks(tracks);
  const hasTracks = tracks.length > 0;
  const progressText = formatAddProgress(progress) ?? '';
  const addButton = (
    <AudioAddButton progress={progress} isAdding={isAdding} onAdd={addTracks} />
  );

  return (
    <GlassPanel className='audio-screen'>
      {hasTracks && <div className='audio-screen-top-row'>{addButton}</div>}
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
          {sortedTracks.map((track) => (
            <AudioTrackRow key={track.id} track={track} />
          ))}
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
