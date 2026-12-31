import { Pause as PauseIcon, Play as PlayIcon } from 'lucide-react';
import { FCProps } from '@/types/fcProps.type';
import { getPlayPauseLabel } from '@/util/getPlayPauseLabel';
import { ActionContainer } from '../ActionContainer/ActionContainer';
import { GlassPanel } from '../GlassPanel/GlassPanel';
import { getButtonLook } from './helper/getButtonLook';
// After `GlassPanel`: `.framed-play-button` ties with `.glass-panel` over `border-radius`.
import './FramedPlayButton.css';

type Props = {
  isPlaying: boolean;
  disabled: boolean;
  onClick: () => void;
  subject?: string;
};

export const FramedPlayButton: FCProps<Props> = ({
  isPlaying,
  disabled,
  onClick,
  subject,
}) => {
  const buttonLook = getButtonLook(disabled);
  const icon = isPlaying ? <PauseIcon /> : <PlayIcon />;
  const label = [getPlayPauseLabel(isPlaying), subject]
    .filter(Boolean)
    .join(' ');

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
