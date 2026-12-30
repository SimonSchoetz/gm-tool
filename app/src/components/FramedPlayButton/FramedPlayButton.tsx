import { Pause as PauseIcon, Play as PlayIcon } from 'lucide-react';
import { FCProps } from '@/types/fcProps.type';
import { getPlayPauseLabel } from '@/util/getPlayPauseLabel';
import { ActionContainer } from '../ActionContainer/ActionContainer';
import { GlassPanel } from '../GlassPanel/GlassPanel';
// After `GlassPanel`: `.framed-play-button` ties with `.glass-panel` over `border-radius`.
import './FramedPlayButton.css';

type Props = {
  isPlaying: boolean;
  disabled: boolean;
  onClick: () => void;
  // What it plays, where that is not clear from the button's place.
  subject?: string;
};

export const FramedPlayButton: FCProps<Props> = ({
  isPlaying,
  disabled,
  onClick,
  subject,
}) => {
  const buttonLook = disabled ? 'disabled' : 'idle';
  const icon = isPlaying ? <PauseIcon /> : <PlayIcon />;
  const action = getPlayPauseLabel(isPlaying);
  const label = subject === undefined ? action : `${action} ${subject}`;

  return (
    <GlassPanel
      className='framed-play-button'
      intensity='bright'
      buttonLook={buttonLook}
      reflectsLight={!disabled}
    >
      <ActionContainer
        className='framed-play-button-action content-center'
        label={label}
        type='button'
        disabled={disabled}
        onClick={onClick}
      >
        {icon}
      </ActionContainer>
    </GlassPanel>
  );
};
