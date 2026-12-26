import { useContext } from 'react';
import {
  AudioPlayerContext,
  type AudioPlayerHandle,
} from '../AudioPlayerContext';

export const useAudioPlayerHandle = (): AudioPlayerHandle => {
  const player = useContext(AudioPlayerContext);
  if (player === null) {
    throw new Error(
      'Audio player hooks must be used within AudioPlayerProvider',
    );
  }
  return player;
};
