import { useEffect, useRef, useState } from 'react';
import { ListPlus as ListPlusIcon } from 'lucide-react';
import { shownPlaylistName } from '@domain/playlists';
import { AnchoredPopup } from '@/components/AnchoredPopup/AnchoredPopup';
import { Checkbox } from '@/components/Checkbox/Checkbox';
import { ClickableIcon } from '@/components/ClickableIcon/ClickableIcon';
import { ListTint } from '@/components/ListTint/ListTint';
import { PopupSurface } from '@/components/PopupSurface/PopupSurface';
import { usePlaylists } from '@/data-access-layer';
import { FCProps } from '@/types/fcProps.type';
import './TrackPlaylistsButton.css';

type Props = {
  trackId: string;
  trackName: string;
  isRowLoaded: boolean;
};

export const TrackPlaylistsButton: FCProps<Props> = ({
  trackId,
  trackName,
  isRowLoaded,
}) => {
  const { playlists, addTracks, removeTrack } = usePlaylists();
  const [isOpen, setIsOpen] = useState(false);
  const buttonRef = useRef<HTMLButtonElement | null>(null);
  const listRef = useRef<HTMLDivElement | null>(null);
  const listIcon = <ListPlusIcon />;

  useEffect(() => {
    if (!isOpen) return;
    listRef.current?.querySelector('input')?.focus();
  }, [isOpen]);

  // A press must not take the focus from a name field: the list would re-order under the pointer.
  const onButtonMouseDown = (event: React.MouseEvent<HTMLButtonElement>) => {
    event.preventDefault();
  };

  const getAnchorRect = () =>
    buttonRef.current?.getBoundingClientRect() ?? null;

  const onToggle = () => {
    setIsOpen((open) => !open);
  };

  const onDismiss = () => {
    if (listRef.current?.contains(document.activeElement)) {
      buttonRef.current?.focus();
    }
    setIsOpen(false);
  };

  return (
    <>
      <ClickableIcon
        ref={buttonRef}
        className='track-playlists-button'
        icon={listIcon}
        isActive={isRowLoaded}
        label={`Playlists of ${trackName}`}
        type='button'
        aria-haspopup='dialog'
        aria-expanded={isOpen}
        onMouseDown={onButtonMouseDown}
        onClick={onToggle}
      />
      {isOpen && (
        <AnchoredPopup
          getAnchorRect={getAnchorRect}
          side='below-end'
          onDismiss={onDismiss}
          openerRef={buttonRef}
        >
          <PopupSurface className='track-playlists-popup'>
            <div ref={listRef} role='group' aria-label='In playlists'>
              <div className='track-playlists-popup-heading label'>
                In playlists
              </div>
              {playlists.map((playlist) => (
                <label key={playlist.id} className='track-playlists-popup-row'>
                  <Checkbox
                    checked={playlist.trackIds.includes(trackId)}
                    onChange={(event) => {
                      if (event.target.checked) {
                        void addTracks(playlist.id, [trackId]);
                      } else {
                        void removeTrack(playlist.id, trackId);
                      }
                    }}
                  />
                  <ListTint color={playlist.color}>
                    <span className='clip-text'>
                      {shownPlaylistName(playlist.name)}
                    </span>
                  </ListTint>
                </label>
              ))}
              {playlists.length === 0 && (
                <p className='track-playlists-popup-none'>No playlists yet.</p>
              )}
            </div>
          </PopupSurface>
        </AnchoredPopup>
      )}
    </>
  );
};
