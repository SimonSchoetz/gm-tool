import { DndContext, closestCenter, type DragEndEvent } from '@dnd-kit/core';
import {
  SortableContext,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import type { AudioTrack } from '@db/audio-track';
import { useReorderSensors } from '@/hooks/useReorderSensors';
import { FCProps } from '@/types/fcProps.type';
import { getMoveOrders } from '@/util/getMoveOrders';
import { reorderIds } from '@/util/reorderIds';
import { PlaylistTrackItem } from '../PlaylistTrackItem/PlaylistTrackItem';
import './PlaylistTracks.css';

type Props = {
  tracks: AudioTrack[];
  playlistName: string;
  onReorder: (orderedIds: string[]) => void;
  onRemove: (track: AudioTrack) => void;
  focusedTrackId: string | null;
  onFocusTaken: () => void;
};

export const PlaylistTracks: FCProps<Props> = ({
  tracks,
  playlistName,
  onReorder,
  onRemove,
  focusedTrackId,
  onFocusTaken,
}) => {
  const sensors = useReorderSensors();
  const trackIds = tracks.map((track) => track.id);

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over || active.id === over.id) return;

    onReorder(reorderIds(trackIds, String(active.id), String(over.id)));
  };

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCenter}
      onDragEnd={handleDragEnd}
    >
      <SortableContext items={trackIds} strategy={verticalListSortingStrategy}>
        <div className='playlist-tracks'>
          {tracks.map((track) => (
            <PlaylistTrackItem
              key={track.id}
              track={track}
              playlistName={playlistName}
              moveOrders={getMoveOrders(
                trackIds,
                [track.id],
                track.id,
                trackIds,
              )}
              onMove={onReorder}
              onRemove={onRemove}
              takesFocus={focusedTrackId === track.id}
              onFocusTaken={onFocusTaken}
            />
          ))}
        </div>
      </SortableContext>
    </DndContext>
  );
};
