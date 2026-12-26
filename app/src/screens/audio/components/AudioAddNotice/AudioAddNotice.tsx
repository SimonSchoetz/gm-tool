import { XIcon } from 'lucide-react';
import { ClickableIcon } from '@/components/ClickableIcon/ClickableIcon';
import type { AudioTrackAddFailure } from '@domain';
import { FCProps } from '@/types/fcProps.type';
import { getFailureReasonText } from './helper/getFailureReasonText';
import { getNoticeTitle } from './helper/getNoticeTitle';
import './AudioAddNotice.css';

type Props = {
  failures: AudioTrackAddFailure[];
  pickedTotal: number;
  onDismiss: () => void;
};

export const AudioAddNotice: FCProps<Props> = ({
  failures,
  pickedTotal,
  onDismiss,
}) => {
  const title = getNoticeTitle(failures.length, pickedTotal);

  return (
    <div className='audio-add-notice'>
      <div className='audio-add-notice-body'>
        <strong>{title}</strong>
        <ul className='audio-add-notice-lines scroll-edge-fade scroll-edge-fade--sm'>
          {failures.map((failure, index) => (
            <li key={`${index}-${failure.fileName}`}>
              {failure.fileName}: {getFailureReasonText(failure.reason)}
            </li>
          ))}
        </ul>
      </div>
      <ClickableIcon icon={<XIcon />} label='Dismiss' onClick={onDismiss} />
    </div>
  );
};
