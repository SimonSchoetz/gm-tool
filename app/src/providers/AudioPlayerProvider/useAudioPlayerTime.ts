import { useContext, useSyncExternalStore } from 'react';
import { AudioPlayerContext } from './AudioPlayerContext';

type UseAudioPlayerTimeReturn = {
  position: number;
  duration: number | null;
};

export const useAudioPlayerTime = (): UseAudioPlayerTimeReturn => {
  const player = useContext(AudioPlayerContext);
  if (player === null) {
    throw new Error(
      'useAudioPlayerTime must be used within AudioPlayerProvider',
    );
  }
  const position = useSyncExternalStore(player.subscribe, player.getPosition);
  const duration = useSyncExternalStore(player.subscribe, player.getDuration);

  return { position, duration };
};
