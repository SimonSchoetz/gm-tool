import { useEffect, useEffectEvent, useRef } from 'react';
import { useSetting } from '@/data-access-layer';
import type { AudioPlayer } from '../helper/createAudioPlayer';

// Brings the player back as it was once the library and the stored value are read, and stores what changes after that.
export const useRememberedPlayback = (
  player: AudioPlayer,
  isLibraryLoaded: boolean,
): void => {
  const { value, isLoaded, update } = useSetting('audioPlayer');
  // What is stored, as text; null until the restore ran, and nothing is written before it.
  const storedRef = useRef<string | null>(null);

  const remember = useEffectEvent(() => {
    if (storedRef.current === null) return;
    const remembered = player.getRemembered();
    const next = JSON.stringify(remembered);
    if (next === storedRef.current) return;
    storedRef.current = next;
    update(remembered);
  });

  useEffect(
    () =>
      player.subscribe(() => {
        remember();
      }),
    [player],
  );

  useEffect(() => {
    if (!isLibraryLoaded || !isLoaded || storedRef.current !== null) return;
    if (value !== null) player.restore(value);
    storedRef.current = JSON.stringify(player.getRemembered());
  }, [player, isLibraryLoaded, isLoaded, value]);
};
