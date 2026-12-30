import {
  Repeat as RepeatIcon,
  Repeat1 as Repeat1Icon,
  Shuffle as ShuffleIcon,
  SkipBack as SkipBackIcon,
  SkipForward as SkipForwardIcon,
} from 'lucide-react';
import type { RepeatMode } from '@domain/audio-tracks';
import { FramedPlayButton } from '@/components/FramedPlayButton/FramedPlayButton';
import { useAudioPlayer } from '@/providers/AudioPlayerProvider';
import { PlayerButton } from '../PlayerButton/PlayerButton';
import './PlayerTransport.css';

const REPEAT_LABELS: Record<RepeatMode, string> = {
  off: 'Repeat: off',
  all: 'Repeat: all tracks',
  one: 'Repeat: this track',
};

export const PlayerTransport = () => {
  const {
    loadedTrackId,
    isPlaying,
    isShuffled,
    repeat,
    toggle,
    previous,
    next,
    toggleShuffle,
    cycleRepeat,
  } = useAudioPlayer();
  const isEmpty = loadedTrackId === null;
  const repeatIcon = repeat === 'one' ? <Repeat1Icon /> : <RepeatIcon />;
  const repeatLabel = REPEAT_LABELS[repeat];
  const isRepeating = repeat !== 'off';

  return (
    <div className='player-transport'>
      <PlayerButton
        icon={<SkipBackIcon />}
        label='Previous track'
        disabled={isEmpty}
        onClick={previous}
      />
      <FramedPlayButton
        isPlaying={isPlaying}
        disabled={isEmpty}
        onClick={toggle}
      />
      <PlayerButton
        icon={<SkipForwardIcon />}
        label='Next track'
        disabled={isEmpty}
        onClick={next}
      />
      <PlayerButton
        variant='mode'
        icon={<ShuffleIcon />}
        label='Shuffle'
        aria-pressed={isShuffled}
        isActive={isShuffled}
        onClick={toggleShuffle}
      />
      <PlayerButton
        variant='mode'
        icon={repeatIcon}
        label={repeatLabel}
        isActive={isRepeating}
        onClick={cycleRepeat}
      />
    </div>
  );
};
