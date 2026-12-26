import type { AudioTrack } from '@db/audio-track';
import { FCProps } from '@/types/fcProps.type';
import { getTrackDisplayName } from '../../helper/getTrackDisplayName';
import { formatTrackLength } from '../../helper/formatTrackLength';
import './AudioTrackRow.css';

type Props = {
  track: AudioTrack;
};

export const AudioTrackRow: FCProps<Props> = ({ track }) => {
  const name = getTrackDisplayName(track);
  const length = formatTrackLength(track.duration_ms);

  return (
    <li className='audio-track-row'>
      <span className='audio-track-row-name'>{name}</span>
      <span className='audio-track-row-length'>{length}</span>
    </li>
  );
};
