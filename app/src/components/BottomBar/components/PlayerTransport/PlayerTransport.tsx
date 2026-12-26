import {
  Pause as PauseIcon,
  Play as PlayIcon,
  SkipBack as SkipBackIcon,
  SkipForward as SkipForwardIcon,
} from 'lucide-react';
import { ClickableIcon } from '@/components/ClickableIcon/ClickableIcon';
import { useAudioPlayer } from '@/providers/AudioPlayerProvider';
import './PlayerTransport.css';

export const PlayerTransport = () => {
  const { loadedTrackId, isPlaying, toggle, previous, next } = useAudioPlayer();
  const isEmpty = loadedTrackId === null;
  const toggleIcon = isPlaying ? <PauseIcon /> : <PlayIcon />;
  const toggleLabel = isPlaying ? 'Pause' : 'Play';

  return (
    <div className='player-transport'>
      <ClickableIcon
        className='player-transport-button'
        icon={<SkipBackIcon />}
        label='Previous track'
        type='button'
        disabled={isEmpty}
        onClick={previous}
      />
      <ClickableIcon
        className='player-transport-button player-transport-toggle'
        icon={toggleIcon}
        label={toggleLabel}
        type='button'
        disabled={isEmpty}
        onClick={toggle}
      />
      <ClickableIcon
        className='player-transport-button'
        icon={<SkipForwardIcon />}
        label='Next track'
        type='button'
        disabled={isEmpty}
        onClick={next}
      />
    </div>
  );
};
