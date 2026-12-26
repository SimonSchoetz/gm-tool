import { ReactNode, useEffect, useState } from 'react';
import { shownTrackName, sortTracks } from '@domain/audio-tracks';
import { useAudioTracks, useFetchAudioTrackUrl } from '@/data-access-layer';
import type { FCProps } from '@/types/fcProps.type';
import { AudioPlayerContext } from './AudioPlayerContext';
import { createAudioPlayer } from './helper/createAudioPlayer';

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

  useEffect(
    () => () => {
      player.stopSound();
    },
    [player],
  );

  return <AudioPlayerContext value={player}>{children}</AudioPlayerContext>;
};
