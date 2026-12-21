import {
  DndContext,
  closestCenter,
  PointerSensor,
  KeyboardSensor,
  useSensor,
  useSensors,
} from '@dnd-kit/core';
import {
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import type { DragEndEvent } from '@dnd-kit/core';
import type { Ref } from 'react';
import { FCProps } from '@/types/fcProps.type';
import { GlassPanel } from '../GlassPanel/GlassPanel';
import { NewItemBtn } from '../NewItemBtn';
import { ReorderableNavListItem } from './components/ReorderableNavListItem/ReorderableNavListItem';
import { reorderIds } from '@/util/reorderIds';
import './ReorderableNavList.css';

type Props = {
  items: { id: string; label: string; isChecked: boolean }[];
  activeId: string | null;
  onSelect: (id: string) => void;
  onReorder: (orderedIds: string[]) => void;
  newItem: { label: string; onClick: () => void } | null;
  newItemRef: Ref<HTMLButtonElement>;
};

export const ReorderableNavList: FCProps<Props> = ({
  items,
  activeId,
  onSelect,
  onReorder,
  newItem,
  newItemRef,
}) => {
  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    }),
  );

  const itemIds = items.map((item) => item.id);

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over || active.id === over.id) return;

    onReorder(reorderIds(itemIds, String(active.id), String(over.id)));
  };

  return (
    <GlassPanel className='reorderable-nav-list' intensity='off'>
      <DndContext
        sensors={sensors}
        collisionDetection={closestCenter}
        onDragEnd={handleDragEnd}
      >
        <SortableContext items={itemIds} strategy={verticalListSortingStrategy}>
          <div className='reorderable-nav-list-items'>
            {items.map((item) => (
              <ReorderableNavListItem
                key={item.id}
                id={item.id}
                label={item.label}
                variant={
                  item.id === activeId
                    ? 'active'
                    : item.isChecked
                      ? 'checked'
                      : null
                }
                onSelect={onSelect}
              />
            ))}
          </div>
        </SortableContext>
      </DndContext>
      {newItem && (
        <NewItemBtn
          ref={newItemRef}
          className='reorderable-nav-list-new-item-btn'
          label={newItem.label}
          suppressAnimation
          onClick={newItem.onClick}
        />
      )}
    </GlassPanel>
  );
};
