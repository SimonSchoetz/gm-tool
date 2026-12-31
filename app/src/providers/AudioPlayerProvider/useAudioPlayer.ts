import { useSyncExternalStore } from 'react';
import type { AudioPlayerHandle } from './AudioPlayerContext';
import type { AudioPlayerState } from './helper/createAudioPlayer';
import { useAudioPlayerHandle } from './hooks/useAudioPlayerHandle';

type UseAudioPlayerReturn = AudioPlayerState &
  Pick<
    AudioPlayerHandle,
    | 'toggle'
    | 'pressTrack'
    | 'startPlaylist'
    | 'pressPlaylistTrack'
    | 'previous'
    | 'next'
    | 'seek'
    | 'previewPosition'
    | 'commitPreview'
    | 'toggleShuffle'
    | 'cycleRepeat'
    | 'setVolume'
    | 'toggleMute'
  >;

export const useAudioPlayer = (): UseAudioPlayerReturn => {
  const player = useAudioPlayerHandle();
  const state = useSyncExternalStore(player.subscribe, player.getState);

  return {
    ...state,
    toggle: player.toggle,
    pressTrack: player.pressTrack,
    startPlaylist: player.startPlaylist,
    pressPlaylistTrack: player.pressPlaylistTrack,
    previous: player.previous,
    next: player.next,
    seek: player.seek,
    previewPosition: player.previewPosition,
    commitPreview: player.commitPreview,
    toggleShuffle: player.toggleShuffle,
    cycleRepeat: player.cycleRepeat,
    setVolume: player.setVolume,
    toggleMute: player.toggleMute,
  };
};
