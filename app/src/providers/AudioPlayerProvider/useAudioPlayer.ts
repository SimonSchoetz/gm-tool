import { useContext, useSyncExternalStore } from 'react';
import { AudioPlayerContext } from './AudioPlayerContext';
import type { AudioPlayerHandle } from './AudioPlayerContext';
import type { AudioPlayerState } from './helper/createAudioPlayer';

type UseAudioPlayerReturn = AudioPlayerState &
  Pick<
    AudioPlayerHandle,
    | 'toggle'
    | 'pressTrack'
    | 'previous'
    | 'next'
    | 'seek'
    | 'toggleShuffle'
    | 'cycleRepeat'
    | 'setVolume'
    | 'toggleMute'
  >;

export const useAudioPlayer = (): UseAudioPlayerReturn => {
  const player = useContext(AudioPlayerContext);
  if (player === null) {
    throw new Error('useAudioPlayer must be used within AudioPlayerProvider');
  }
  const state = useSyncExternalStore(player.subscribe, player.getState);

  return {
    ...state,
    toggle: player.toggle,
    pressTrack: player.pressTrack,
    previous: player.previous,
    next: player.next,
    seek: player.seek,
    toggleShuffle: player.toggleShuffle,
    cycleRepeat: player.cycleRepeat,
    setVolume: player.setVolume,
    toggleMute: player.toggleMute,
  };
};
