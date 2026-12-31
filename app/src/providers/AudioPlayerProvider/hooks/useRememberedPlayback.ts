import { useEffect, useEffectEvent, useRef } from 'react';
import type { PlaylistPlace } from '@domain/playlists';
import { usePlaylists, useSetting } from '@/data-access-layer';
import type { AudioPlayer } from '../helper/createAudioPlayer';

export const useRememberedPlayback = (
  player: AudioPlayer,
  areListsLoaded: boolean,
): void => {
  const { savePlace } = usePlaylists();
  const { value, isLoaded, update } = useSetting('audioPlayer');
  const storedRef = useRef<string | null>(null);

  const remember = useEffectEvent(() => {
    if (storedRef.current === null) return;
    const remembered = player.getRemembered();
    const next = JSON.stringify(remembered);
    if (next === storedRef.current) return;
    storedRef.current = next;
    update(remembered);
  });

  const keepPlace = useEffectEvent(
    (playlistId: string, place: PlaylistPlace | null) => {
      savePlace(playlistId, place);
    },
  );

  useEffect(
    () =>
      player.subscribePlace((playlistId, place) => {
        keepPlace(playlistId, place);
      }),
    [player],
  );

  useEffect(
    () =>
      player.subscribe(() => {
        remember();
      }),
    [player],
  );

  useEffect(() => {
    if (!areListsLoaded || !isLoaded || storedRef.current !== null) return;
    if (value !== null) player.restore(value);
    storedRef.current = JSON.stringify(player.getRemembered());
  }, [player, areListsLoaded, isLoaded, value]);
};
