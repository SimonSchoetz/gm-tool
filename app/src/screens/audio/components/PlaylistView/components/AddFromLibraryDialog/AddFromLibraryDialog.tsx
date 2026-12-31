import { useId, useState, type Dispatch, type SetStateAction } from 'react';
import { createPortal } from 'react-dom';
import { Button } from '@/components/Button/Button';
import { Checkbox } from '@/components/Checkbox/Checkbox';
import { GlassPanel } from '@/components/GlassPanel/GlassPanel';
import PopUpContainer from '@/components/PopUpContainer/PopUpContainer';
import { SearchInput } from '@/components/SearchInput/SearchInput';
import { useAudioTracks, usePlaylists } from '@/data-access-layer';
import { FCProps } from '@/types/fcProps.type';
import { formatDuration } from '@/util/formatDuration';
import { shownTrackName } from '@domain/audio-tracks';
import { shownPlaylistName } from '@domain/playlists';
import { getVisibleTracks } from '../../../../helper/getVisibleTracks';
import { useRoutedPlaylist } from '../../hooks/useRoutedPlaylist';
import { getAddButtonLabel } from './helper/getAddButtonLabel';
import { toggleTickedId } from './helper/toggleTickedId';
// After `GlassPanel`: `.add-from-library-dialog` ties with `.glass-panel` over `border-radius`.
import './AddFromLibraryDialog.css';

type Props = {
  onClose: () => void;
};

export const AddFromLibraryDialog: FCProps<Props> = ({ onClose }) => {
  const playlist = useRoutedPlaylist();
  const { tracks } = useAudioTracks();
  const { addTracks } = usePlaylists();
  const [popupState, setPopupState] = useState<'open' | 'closed'>('open');
  const [searchTerm, setSearchTerm] = useState('');
  const [tickedIds, setTickedIds] = useState<string[]>([]);
  const titleId = useId();
  const visibleTracks = getVisibleTracks(tracks, searchTerm, null, {
    key: 'name',
    direction: 'asc',
  });
  const addLabel = getAddButtonLabel(tickedIds.length);

  if (playlist === null) return;

  const title = `Add to ${shownPlaylistName(playlist.name)}`;
  const memberIds = playlist.trackIds;

  const changePopupState: Dispatch<SetStateAction<'open' | 'closed'>> = (
    next,
  ) => {
    setPopupState(next);
    if (next === 'closed') onClose();
  };

  const onAdd = () => {
    void addTracks(playlist.id, tickedIds);
    changePopupState('closed');
  };

  return createPortal(
    <PopUpContainer
      state={popupState}
      setState={changePopupState}
      label={title}
    >
      <GlassPanel
        className='add-from-library-dialog'
        role='group'
        aria-labelledby={titleId}
      >
        <h1 id={titleId} className='add-from-library-dialog-title'>
          {title}
        </h1>
        <SearchInput
          onSearch={setSearchTerm}
          placeholder='Search tracks'
          focusOnMount
        />
        <ul className='add-from-library-dialog-list scroll-edge-fade scroll-edge-fade--shadow-gutter'>
          {visibleTracks.map((track) => {
            const isMember = memberIds.includes(track.id);
            const note =
              (isMember && 'in the playlist') ||
              formatDuration(track.duration_ms);

            return (
              <li key={track.id}>
                <label className='add-from-library-dialog-row'>
                  <Checkbox
                    checked={isMember || tickedIds.includes(track.id)}
                    disabled={isMember}
                    onChange={() => {
                      setTickedIds((ids) => toggleTickedId(ids, track.id));
                    }}
                  />
                  <span className='add-from-library-dialog-name clip-text'>
                    {shownTrackName(track.name)}
                  </span>
                  <span className='add-from-library-dialog-note'>{note}</span>
                </label>
              </li>
            );
          })}
          {visibleTracks.length === 0 && (
            <li className='add-from-library-dialog-none'>No results found</li>
          )}
        </ul>
        <Button
          label={addLabel}
          onClick={onAdd}
          disabled={tickedIds.length === 0}
        />
      </GlassPanel>
    </PopUpContainer>,
    document.body,
  );
};
