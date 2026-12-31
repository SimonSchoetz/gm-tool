import { useEffect, useRef, type CSSProperties, type RefObject } from 'react';
import { Plus as PlusIcon, Volume2 as Volume2Icon } from 'lucide-react';
import { ActionContainer } from '@/components/ActionContainer/ActionContainer';
import { AnchoredPopup } from '@/components/AnchoredPopup/AnchoredPopup';
import { Button } from '@/components/Button/Button';
import { ListTint } from '@/components/ListTint/ListTint';
import { PopupSurface } from '@/components/PopupSurface/PopupSurface';
import { useAudioTracks, usePlaylists } from '@/data-access-layer';
import { useCreateAndOpenPlaylist } from '@/hooks/useCreateAndOpenPlaylist';
import { useAudioPlayer } from '@/providers/AudioPlayerProvider';
import { FCProps } from '@/types/fcProps.type';
import { getPickerRow } from './helper/getPickerRow';
import './PlaylistPicker.css'; // after ActionContainer: .playlist-picker-row ties with .action-container on color and the disabled cursor

type Props = {
  openerRef: RefObject<HTMLButtonElement | null>;
  onClose: () => void;
};

export const PlaylistPicker: FCProps<Props> = ({ openerRef, onClose }) => {
  const { playlists } = usePlaylists();
  const { tracks } = useAudioTracks();
  const { playlistId, loadedTrackId, isPlaying, startPlaylist } =
    useAudioPlayer();
  const createAndOpen = useCreateAndOpenPlaylist();
  const listRef = useRef<HTMLDivElement | null>(null);
  const plusIcon = <PlusIcon />;

  useEffect(() => {
    listRef.current?.querySelector<HTMLElement>('button:enabled')?.focus();
  }, []);

  const getAnchorRect = () =>
    openerRef.current?.getBoundingClientRect() ?? null;

  const closeAndReturn = () => {
    openerRef.current?.focus();
    onClose();
  };

  const onDismiss = () => {
    if (listRef.current?.contains(document.activeElement)) {
      openerRef.current?.focus();
    }
    onClose();
  };

  const onStart = (id: string) => {
    startPlaylist(id);
    closeAndReturn();
  };

  const onCreate = () => {
    onClose();
    createAndOpen();
  };

  return (
    <AnchoredPopup
      getAnchorRect={getAnchorRect}
      // Nothing fits below the bottom bar, so it flips above, its left edge on the button's.
      side='below-start'
      onDismiss={onDismiss}
      openerRef={openerRef}
    >
      <PopupSurface className='playlist-picker'>
        <div ref={listRef} role='group' aria-label='Playlists'>
          {playlists.length > 0 ? (
            <div className='playlist-picker-rows scroll-edge-fade scroll-edge-fade--sm scroll-edge-fade--no-top scroll-edge-fade--no-bottom scroll-edge-fade--shadow-gutter'>
              {playlists.map((playlist) => {
                const { name, isInBar, detail } = getPickerRow(
                  playlist,
                  tracks,
                  { playlistId, loadedTrackId, isPlaying },
                );
                return (
                  <ListTint key={playlist.id} color={playlist.color}>
                    <ActionContainer
                      label={`${name}, ${detail}`}
                      type='button'
                      className='playlist-picker-row'
                      disabled={playlist.trackIds.length === 0}
                      aria-current={isInBar}
                      title={name}
                      style={
                        {
                          '--rt-playlist-picker-color': playlist.color,
                        } as CSSProperties
                      }
                      onClick={() => {
                        onStart(playlist.id);
                      }}
                    >
                      <span
                        className='playlist-picker-color'
                        aria-hidden='true'
                      />
                      <span className='playlist-picker-text'>
                        <span className='playlist-picker-name clip-text'>
                          {name}
                        </span>
                        <span className='playlist-picker-detail clip-text'>
                          {detail}
                        </span>
                      </span>
                      {isInBar && <Volume2Icon aria-hidden='true' />}
                    </ActionContainer>
                  </ListTint>
                );
              })}
            </div>
          ) : (
            <div className='playlist-picker-empty'>
              <p>No playlists yet.</p>
              <Button icon={plusIcon} label='New playlist' onClick={onCreate} />
            </div>
          )}
        </div>
      </PopupSurface>
    </AnchoredPopup>
  );
};
