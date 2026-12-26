import {
  Pause as PauseIcon,
  Play as PlayIcon,
  Repeat as RepeatIcon,
  Repeat1 as Repeat1Icon,
  Shuffle as ShuffleIcon,
  SkipBack as SkipBackIcon,
  SkipForward as SkipForwardIcon,
} from 'lucide-react';
import type { RepeatMode } from '@domain/audio-tracks';
import { ClickableIcon } from '@/components/ClickableIcon/ClickableIcon';
import { useAudioPlayer } from '@/providers/AudioPlayerProvider';
import { cn } from '@/util/className';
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
  const toggleIcon = isPlaying ? <PauseIcon /> : <PlayIcon />;
  const toggleLabel = isPlaying ? 'Pause' : 'Play';
  const repeatIcon = repeat === 'one' ? <Repeat1Icon /> : <RepeatIcon />;
  const repeatLabel = REPEAT_LABELS[repeat];
  const isRepeating = repeat !== 'off';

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
      <ClickableIcon
        className={cn(
          'player-transport-button',
          isShuffled && 'player-transport-button--on',
        )}
        icon={<ShuffleIcon />}
        label='Shuffle'
        type='button'
        aria-pressed={isShuffled}
        isActive={isShuffled}
        onClick={toggleShuffle}
      />
      <ClickableIcon
        className={cn(
          'player-transport-button',
          isRepeating && 'player-transport-button--on',
        )}
        icon={repeatIcon}
        label={repeatLabel}
        type='button'
        isActive={isRepeating}
        onClick={cycleRepeat}
      />
    </div>
  );
};
