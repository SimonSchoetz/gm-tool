import type { AudioTrackAddFailure } from '@domain';
import { FCProps } from '@/types/fcProps.type';
import { formatAddProgress } from '../../helper/formatAddProgress';
import { AudioAddNotice } from '../AudioAddNotice/AudioAddNotice';
import './AudioAddStatus.css';

type Props = {
  progress: { current: number; total: number } | null;
  failures: AudioTrackAddFailure[];
  pickedTotal: number;
  onDismiss: () => void;
};

export const AudioAddStatus: FCProps<Props> = ({
  progress,
  failures,
  pickedTotal,
  onDismiss,
}) => {
  const progressText = formatAddProgress(progress) ?? '';

  return (
    <div role='status' className='audio-add-status'>
      <span className='audio-add-status-progress'>{progressText}</span>
      {failures.length > 0 && (
        <AudioAddNotice
          failures={failures}
          pickedTotal={pickedTotal}
          onDismiss={onDismiss}
        />
      )}
    </div>
  );
};
