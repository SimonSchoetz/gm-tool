import { useAddAudioTracks } from '@/data-access-layer';
import { formatAddProgress } from '../../helper/formatAddProgress';
import { AudioAddNotice } from './components/AudioAddNotice';
import './AudioAddStatus.css';

export const AudioAddStatus = () => {
  const { progress, failures, pickedTotal, dismissFailures } =
    useAddAudioTracks(null);
  const progressText = formatAddProgress(progress) ?? '';

  return (
    <div role='status' className='audio-add-status'>
      <span className='visually-hidden'>{progressText}</span>
      {failures.length > 0 && (
        <AudioAddNotice
          failures={failures}
          pickedTotal={pickedTotal}
          onDismiss={dismissFailures}
        />
      )}
    </div>
  );
};
