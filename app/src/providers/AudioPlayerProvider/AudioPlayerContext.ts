import { createContext } from 'react';
import type { AudioPlayer } from './helper/createAudioPlayer';

export type AudioPlayerHandle = Pick<
  AudioPlayer,
  | 'subscribe'
  | 'getState'
  | 'toggle'
  | 'pressTrack'
  | 'startPlaylist'
  | 'pressPlaylistTrack'
  | 'previous'
  | 'next'
  | 'seek'
  | 'toggleShuffle'
  | 'cycleRepeat'
  | 'setVolume'
  | 'toggleMute'
  | 'getPosition'
  | 'previewPosition'
  | 'commitPreview'
  | 'getDuration'
>;

export const AudioPlayerContext = createContext<AudioPlayerHandle | null>(null);
