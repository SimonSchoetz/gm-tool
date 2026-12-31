import { DndContext, closestCenter, type DragEndEvent } from '@dnd-kit/core';
import {
  SortableContext,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import type { AudioTrack } from '@db/audio-track';
import { useAudioTracks, usePlaylists } from '@/data-access-layer';
import { useReorderSensors } from '@/hooks/useReorderSensors';
import { FCProps } from '@/types/fcProps.type';
import { getMoveOrders } from '@/util/getMoveOrders';
import { reorderIds } from '@/util/reorderIds';
import { getPlaylistTracks } from '../../helper/getPlaylistTracks';
import { useRoutedPlaylist } from '../../hooks/useRoutedPlaylist';
import { PlaylistTrackItem } from './components/PlaylistTrackItem/PlaylistTrackItem';
import './PlaylistTracks.css';

type Props = {
  onRemove: (track: AudioTrack) => void;
  focusedTrackId: string | null;
  onFocusTaken: () => void;
};

export const PlaylistTracks: FCProps<Props> = ({
  onRemove,
  focusedTrackId,
  onFocusTaken,
}) => {
  const sensors = useReorderSensors();
  const playlist = useRoutedPlaylist();
  const { reorderTracks } = usePlaylists();
  const { tracks: library } = useAudioTracks();

  if (playlist === null) return;

  const tracks = getPlaylistTracks(playlist.trackIds, library);
  const marksStart = playlist.starts_with === 'first';
  const trackIds = tracks.map((track) => track.id);

  const onReorder = (orderedIds: string[]) => {
    reorderTracks(playlist.id, orderedIds);
  };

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
          {tracks.map((track, index) => (
            <PlaylistTrackItem
              key={track.id}
              track={track}
              isStart={marksStart && index === 0}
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
