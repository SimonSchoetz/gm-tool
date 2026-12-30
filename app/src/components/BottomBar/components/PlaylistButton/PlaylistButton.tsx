import { useRef, useState } from 'react';
import { ListMusic as ListMusicIcon } from 'lucide-react';
import { shownPlaylistName } from '@domain/playlists';
import { ActionContainer } from '@/components/ActionContainer/ActionContainer';
import { GlassPanel } from '@/components/GlassPanel/GlassPanel';
import { usePlaylists } from '@/data-access-layer';
import { useAudioPlayer } from '@/providers/AudioPlayerProvider';
import { PlaylistPicker } from './components/PlaylistPicker';
// After `GlassPanel`: `.playlist-button` ties with `.glass-panel` over `border-radius`.
import './PlaylistButton.css';

export const PlaylistButton = () => {
  const { playlists } = usePlaylists();
  const { playlistId, isPlaying } = useAudioPlayer();
  const [isOpen, setIsOpen] = useState(false);
  const buttonRef = useRef<HTMLButtonElement | null>(null);
  const playlist = playlists.find(({ id }) => id === playlistId) ?? null;
  const label =
    playlist === null ? 'Playlists' : shownPlaylistName(playlist.name);
  const announcement = playlist !== null && isPlaying ? `Playing ${label}` : '';

  const onToggle = () => {
    setIsOpen((open) => !open);
  };

  const onClose = () => {
    setIsOpen(false);
  };

  return (
    <>
      <GlassPanel
        className='playlist-button'
        intensity='bright'
        buttonLook='idle'
        reflectsLight
        title={label}
      >
        <ActionContainer
          ref={buttonRef}
          className='playlist-button-action content-center'
          label={label}
          type='button'
          aria-haspopup='dialog'
          aria-expanded={isOpen}
          onClick={onToggle}
        >
          <ListMusicIcon />
          <span className='playlist-button-name clip-text'>{label}</span>
        </ActionContainer>
      </GlassPanel>
      <span role='status' className='playlist-button-status'>
        {announcement}
      </span>
      {isOpen && <PlaylistPicker openerRef={buttonRef} onClose={onClose} />}
    </>
  );
};
