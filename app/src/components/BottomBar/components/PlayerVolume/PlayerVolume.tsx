import { Volume2 as Volume2Icon, VolumeX as VolumeXIcon } from 'lucide-react';
import { ClickableIcon } from '@/components/ClickableIcon/ClickableIcon';
import { RangeInput } from '@/components/RangeInput/RangeInput';
import { useAudioPlayer } from '@/providers/AudioPlayerProvider';
import './PlayerVolume.css';

export const PlayerVolume = () => {
  const { volume, isMuted, setVolume, toggleMute } = useAudioPlayer();
  const icon = isMuted ? <VolumeXIcon /> : <Volume2Icon />;
  const label = isMuted ? 'Unmute' : 'Mute';
  const shownVolume = isMuted ? 0 : volume;

  const onChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setVolume(Number(event.target.value));
  };

  return (
    <div className='player-volume'>
      <ClickableIcon
        className='player-volume-button'
        icon={icon}
        label={label}
        type='button'
        onClick={toggleMute}
      />
      <div className='player-volume-popup'>
        <div className='player-volume-surface'>
          <RangeInput
            className='player-volume-slider'
            aria-label='Volume'
            orientation='vertical'
            progress={shownVolume}
            min={0}
            max={1}
            step={0.05}
            value={shownVolume}
            onChange={onChange}
          />
        </div>
      </div>
    </div>
  );
};
