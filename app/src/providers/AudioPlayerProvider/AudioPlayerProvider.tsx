import { ReactNode, useEffect, useState } from 'react';
import { shownTrackName, sortTracks } from '@domain/audio-tracks';
import {
  useAudioTracks,
  useFetchAudioTrackUrl,
  usePlaylists,
} from '@/data-access-layer';
import type { FCProps } from '@/types/fcProps.type';
import { AudioPlayerContext } from './AudioPlayerContext';
import { createAudioPlayer } from './helper/createAudioPlayer';
import { createFadeClock } from './helper/createFadeClock';
import { useRememberedPlayback } from './hooks/useRememberedPlayback';

type Props = { children: ReactNode };

export const AudioPlayerProvider: FCProps<Props> = ({ children }) => {
  const { fetchAudioTrackUrl } = useFetchAudioTrackUrl();
  const [player] = useState(() =>
    createAudioPlayer(fetchAudioTrackUrl, createFadeClock()),
  );
  const { tracks, isLoaded } = useAudioTracks();

  useEffect(() => {
    if (!isLoaded) return;
    player.setLibrary(
      sortTracks(tracks, (track) => shownTrackName(track.name)),
    );
  }, [player, tracks, isLoaded]);

  const { playlists, isLoaded: arePlaylistsLoaded } = usePlaylists();

  useEffect(() => {
    if (arePlaylistsLoaded) player.setPlaylists(playlists);
  }, [player, playlists, arePlaylistsLoaded]);

  // Below the effects above: the player needs the library and the playlists before it can restore a track.
  useRememberedPlayback(player, isLoaded && arePlaylistsLoaded);

  useEffect(
    () => () => {
      player.stopSound();
    },
    [player],
  );

  return <AudioPlayerContext value={player}>{children}</AudioPlayerContext>;
};
