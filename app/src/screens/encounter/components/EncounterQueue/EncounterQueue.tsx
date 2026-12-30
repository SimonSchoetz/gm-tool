import { useState } from 'react';
import { DndContext, closestCenter } from '@dnd-kit/core';
import {
  SortableContext,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import type { DragEndEvent, DragStartEvent } from '@dnd-kit/core';
import { useParams } from '@tanstack/react-router';
import { GlassPanel } from '@/components/GlassPanel/GlassPanel';
import { LoadingIcon } from '@/components/LoadingIcon/LoadingIcon';
import { useEncounterQueueItems } from '@/data-access-layer';
import { useReorderSensors } from '@/hooks/useReorderSensors';
import { FCProps } from '@/types/fcProps.type';
import { getMoveOrders } from '@/util/getMoveOrders';
import { reorderIdsAsBlock } from '@/util/reorderIdsAsBlock';
import type { SelectionModifiers } from '../../helper/applySelectionClick';
import { useEncounterQueueEntries } from '../../hooks/useEncounterQueueEntries';
import { EncounterQueueEntry } from './components/EncounterQueueEntry';
import { countOtherDragged } from './helper/countOtherDragged';
import { foldBlockDrag } from './helper/foldBlockDrag';
import { getBlockDragOtherIds } from './helper/getBlockDragOtherIds';
import { getDraggedIds } from './helper/getDraggedIds';
// After the GlassPanel import: .encounter-queue and .glass-panel set border-radius at equal specificity, and the later stylesheet wins.
import './EncounterQueue.css';

type BlockDrag = { activeId: string; otherIds: string[]; folded: boolean };

type Props = {
  selectedIds: string[];
  onSelect: (id: string, modifiers: SelectionModifiers) => void;
};

export const EncounterQueue: FCProps<Props> = ({ selectedIds, onSelect }) => {
  const { encounterId } = useParams({
    from: '/adventure/$adventureId/encounter/$encounterId',
  });
  const { entries, loading } = useEncounterQueueEntries();
  const { queueItems, reorderQueueItems } = useEncounterQueueItems(encounterId);

  const sensors = useReorderSensors();

  const [blockDrag, setBlockDrag] = useState<BlockDrag | null>(null);

  if (loading) {
    return (
      <div className='content-center'>
        <LoadingIcon />
      </div>
    );
  }

  // The full list in the DAL's order, never the shown ids: a shown-only list would rewrite sort_order for the shown items alone, and the cache update would drop the hidden and removed items.
  const queueIds = queueItems.map((item) => item.id);

  const handleDragStart = (event: DragStartEvent) => {
    const activeId = String(event.active.id);
    const otherIds = getBlockDragOtherIds(selectedIds, activeId);
    // With no other selected entry the state would hold an empty `otherIds`, which folds, badges and adds nothing.
    if (otherIds.length === 0) return;

    setBlockDrag({ activeId, otherIds, folded: false });
    // The other entries leave the list one frame after the drag starts: removed in the commit that starts it, they leave the dragged entry above the pointer by their height, because dnd-kit measures the entry after the removal. The failure is invisible to tests (jsdom computes no layout).
    requestAnimationFrame(() => {
      setBlockDrag(foldBlockDrag);
    });
  };

  const handleDragCancel = () => {
    setBlockDrag(null);
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    setBlockDrag(null);
    if (!over || active.id === over.id) return;

    reorderQueueItems(
      reorderIdsAsBlock(
        queueIds,
        getDraggedIds(String(active.id), blockDrag),
        String(active.id),
        String(over.id),
      ),
    );
  };

  const shownEntries = entries.filter(
    (entry) => !(blockDrag?.folded && blockDrag.otherIds.includes(entry.id)),
  );

  const shownIds = shownEntries.map((entry) => entry.id);

  return (
    <GlassPanel className='encounter-queue' intensity='off'>
      <DndContext
        sensors={sensors}
        collisionDetection={closestCenter}
        onDragStart={handleDragStart}
        onDragCancel={handleDragCancel}
        onDragEnd={handleDragEnd}
      >
        <SortableContext
          items={shownIds}
          strategy={verticalListSortingStrategy}
        >
          <div className='encounter-queue-list scroll-edge-fade scroll-edge-fade--sm scroll-edge-fade--no-top scroll-edge-fade--no-bottom scroll-edge-fade--shadow-gutter'>
            {shownEntries.map((entry) => {
              const movedWith = getBlockDragOtherIds(selectedIds, entry.id);
              return (
                <EncounterQueueEntry
                  key={entry.id}
                  {...entry}
                  selected={selectedIds.includes(entry.id)}
                  otherDraggedCount={countOtherDragged(entry.id, blockDrag)}
                  onSelect={onSelect}
                  moveBlockSize={movedWith.length + 1}
                  moveOrders={getMoveOrders(
                    queueIds,
                    [entry.id, ...movedWith],
                    entry.id,
                    shownIds,
                  )}
                  onMove={reorderQueueItems}
                />
              );
            })}
          </div>
        </SortableContext>
      </DndContext>
    </GlassPanel>
  );
};
