import { ReactNode, useEffect, useState } from 'react';
import { shownTrackName, sortTracks } from '@domain/audio-tracks';
import { useAudioTracks, useFetchAudioTrackUrl } from '@/data-access-layer';
import type { FCProps } from '@/types/fcProps.type';
import { AudioPlayerContext } from './AudioPlayerContext';
import { createAudioPlayer } from './helper/createAudioPlayer';
import { useRememberedPlayback } from './hooks/useRememberedPlayback';

type Props = { children: ReactNode };

export const AudioPlayerProvider: FCProps<Props> = ({ children }) => {
  const { fetchAudioTrackUrl } = useFetchAudioTrackUrl();
  const [player] = useState(() => createAudioPlayer(fetchAudioTrackUrl));
  const { tracks, isLoaded } = useAudioTracks();

  useEffect(() => {
    if (!isLoaded) return;
    player.setLibrary(
      sortTracks(tracks, (track) => shownTrackName(track.name)),
    );
  }, [player, tracks, isLoaded]);

  // Below the effect above: the player needs the library before it can restore a track.
  useRememberedPlayback(player, isLoaded);

  useEffect(
    () => () => {
      player.stopSound();
    },
    [player],
  );

  return <AudioPlayerContext value={player}>{children}</AudioPlayerContext>;
};
