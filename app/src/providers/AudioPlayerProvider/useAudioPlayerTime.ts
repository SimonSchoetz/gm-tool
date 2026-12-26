import { useSyncExternalStore } from 'react';
import { useAudioPlayerHandle } from './hooks/useAudioPlayerHandle';

type UseAudioPlayerTimeReturn = {
  position: number;
  duration: number | null;
};

export const useAudioPlayerTime = (): UseAudioPlayerTimeReturn => {
  const player = useAudioPlayerHandle();
  const position = useSyncExternalStore(player.subscribe, player.getPosition);
  const duration = useSyncExternalStore(player.subscribe, player.getDuration);

  return { position, duration };
};
