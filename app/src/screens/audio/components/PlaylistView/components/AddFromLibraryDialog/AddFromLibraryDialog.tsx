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
import { DEFAULT_LIBRARY_SORT, shownTrackName } from '@domain/audio-tracks';
import { getVisibleTracks } from '../../../../helper/getVisibleTracks';
import { getAddButtonLabel } from './helper/getAddButtonLabel';
import { toggleTickedId } from './helper/toggleTickedId';
import './AddFromLibraryDialog.css';

type Props = {
  playlistId: string;
  playlistName: string;
  onClose: () => void;
};

export const AddFromLibraryDialog: FCProps<Props> = ({
  playlistId,
  playlistName,
  onClose,
}) => {
  const { tracks } = useAudioTracks();
  const { playlists, addTracks } = usePlaylists();
  const [popupState, setPopupState] = useState<'open' | 'closed'>('open');
  const [searchTerm, setSearchTerm] = useState('');
  // In the order ticked, which is the order the tracks are added in.
  const [tickedIds, setTickedIds] = useState<string[]>([]);
  const titleId = useId();
  const title = `Add to ${playlistName}`;
  const memberIds =
    playlists.find(({ id }) => id === playlistId)?.trackIds ?? [];
  const visibleTracks = getVisibleTracks(
    tracks,
    searchTerm,
    null,
    DEFAULT_LIBRARY_SORT,
  );
  const addLabel = getAddButtonLabel(tickedIds.length);

  const changePopupState: Dispatch<SetStateAction<'open' | 'closed'>> = (
    next,
  ) => {
    setPopupState(next);
    if (next === 'closed') onClose();
  };

  const onAdd = () => {
    void addTracks(playlistId, tickedIds);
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
            const note = isMember
              ? 'in the playlist'
              : formatDuration(track.duration_ms);

            return (
              <li key={track.id}>
                <label className='add-from-library-dialog-row'>
                  <Checkbox
                    checked={isMember || tickedIds.includes(track.id)}
                    disabled={isMember}
                    // WKWebView skips a checkbox on Tab unless it has a tabindex.
                    tabIndex={0}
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
