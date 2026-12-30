import { DndContext, closestCenter, type DragEndEvent } from '@dnd-kit/core';
import {
  SortableContext,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import { Link, useNavigate } from '@tanstack/react-router';
import { Plus as PlusIcon } from 'lucide-react';
import { Button } from '@/components/Button/Button';
import { usePlaylists } from '@/data-access-layer';
import { useReorderSensors } from '@/hooks/useReorderSensors';
import { getMoveOrders } from '@/util/getMoveOrders';
import { reorderIds } from '@/util/reorderIds';
import { PlaylistColumnItem } from './components/PlaylistColumnItem/PlaylistColumnItem';
import './PlaylistColumn.css';

export const PlaylistColumn = () => {
  const { playlists, createPlaylist, reorderPlaylists } = usePlaylists();
  const navigate = useNavigate();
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

  const createAndOpen = async () => {
    const playlistId = await createPlaylist();
    await navigate({
      to: '/audio/playlists/$playlistId',
      params: { playlistId },
      state: { focusNameInput: true },
    });
  };

  const onCreate = () => {
    void createAndOpen();
  };

  return (
    <nav className='playlist-column' aria-label='Audio lists'>
      <Link
        to='/audio/tracks'
        className='playlist-column-all-tracks playlist-column-entry'
      >
        All tracks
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
              />
            ))}
          </div>
        </SortableContext>
      </DndContext>
      <Button icon={plusIcon} label='New playlist' onClick={onCreate} />
    </nav>
  );
};
