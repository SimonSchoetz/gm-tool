import { Link } from '@tanstack/react-router';
import { Volume2 as Volume2Icon } from 'lucide-react';
import type { Playlist } from '@db/playlist';
import { shownPlaylistName } from '@domain/playlists';
import { ListTint } from '@/components/ListTint/ListTint';
import { SortableRow } from '@/components/SortableRow';
import { FCProps } from '@/types/fcProps.type';
import type { MoveOrders } from '@/util/getMoveOrders';
import './PlaylistColumnItem.css';

type Props = {
  playlist: Playlist;
  moveOrders: MoveOrders;
  onMove: (orderedIds: string[]) => void;
  isInBar: boolean;
};

export const PlaylistColumnItem: FCProps<Props> = ({
  playlist,
  moveOrders,
  onMove,
  isInBar,
}) => {
  const name = shownPlaylistName(playlist.name);
  const linkParams = { playlistId: playlist.id };

  return (
    <SortableRow
      sortableId={playlist.id}
      rowName={name}
      handleLook='soft'
      className='playlist-column-item'
      moveOrders={moveOrders}
      menuHeading={null}
      menuZIndex={null}
      onMove={onMove}
    >
      <ListTint color={playlist.color}>
        <Link
          to='/audio/playlists/$playlistId'
          params={linkParams}
          className='playlist-column-item-link clip-text'
          title={name}
        >
          {name}
        </Link>
        {isInBar && (
          <Volume2Icon
            className='playlist-column-speaker'
            role='img'
            aria-label='In the audio bar'
          />
        )}
      </ListTint>
    </SortableRow>
  );
};
