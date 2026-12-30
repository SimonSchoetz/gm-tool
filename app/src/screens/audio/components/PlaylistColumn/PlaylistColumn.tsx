import { DndContext, closestCenter, type DragEndEvent } from '@dnd-kit/core';
import {
  SortableContext,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import { Link } from '@tanstack/react-router';
import { Plus as PlusIcon, Volume2 as Volume2Icon } from 'lucide-react';
import { Button } from '@/components/Button/Button';
import { usePlaylists } from '@/data-access-layer';
import { useCreateAndOpenPlaylist } from '@/hooks/useCreateAndOpenPlaylist';
import { useReorderSensors } from '@/hooks/useReorderSensors';
import { useAudioPlayer } from '@/providers/AudioPlayerProvider';
import { getMoveOrders } from '@/util/getMoveOrders';
import { reorderIds } from '@/util/reorderIds';
import { PlaylistColumnItem } from './components/PlaylistColumnItem/PlaylistColumnItem';
import './PlaylistColumn.css';

export const PlaylistColumn = () => {
  const { playlists, reorderPlaylists } = usePlaylists();
  const { playlistId: playlistInBar, loadedTrackId } = useAudioPlayer();
  const onCreate = useCreateAndOpenPlaylist();
  const isLibraryInBar = playlistInBar === null && loadedTrackId !== null;
  const sensors = useReorderSensors();
  const playlistIds = playlists.map((playlist) => playlist.id);
  const plusIcon = <PlusIcon />;

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over || active.id === over.id) return;

    reorderPlaylists(
      reorderIds(playlistIds, String(active.id), String(over.id)),
    );
  };

  return (
    <nav className='playlist-column' aria-label='Audio lists'>
      <Link
        to='/audio/tracks'
        className='playlist-column-all-tracks playlist-column-entry'
      >
        All tracks
        {isLibraryInBar && (
          <Volume2Icon
            className='playlist-column-speaker'
            role='img'
            aria-label='In the audio bar'
          />
        )}
      </Link>
      <h2 className='label playlist-column-label'>Playlists</h2>
      <DndContext
        sensors={sensors}
        collisionDetection={closestCenter}
        onDragEnd={handleDragEnd}
      >
        <SortableContext
          items={playlistIds}
          strategy={verticalListSortingStrategy}
        >
          <div className='playlist-column-list scroll-edge-fade scroll-edge-fade--shadow-gutter'>
            {playlists.map((playlist) => (
              <PlaylistColumnItem
                key={playlist.id}
                playlist={playlist}
                moveOrders={getMoveOrders(
                  playlistIds,
                  [playlist.id],
                  playlist.id,
                  playlistIds,
                )}
                onMove={reorderPlaylists}
                isInBar={playlist.id === playlistInBar}
              />
            ))}
          </div>
        </SortableContext>
      </DndContext>
      <Button icon={plusIcon} label='New playlist' onClick={onCreate} />
    </nav>
  );
};
