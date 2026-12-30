import { DndContext, closestCenter } from '@dnd-kit/core';
import {
  SortableContext,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import type { DragEndEvent } from '@dnd-kit/core';
import type { Ref } from 'react';
import { FCProps } from '@/types/fcProps.type';
import { GlassPanel } from '../GlassPanel/GlassPanel';
import { NewItemBtn } from '../NewItemBtn';
import { ReorderableNavListItem } from './components/ReorderableNavListItem/ReorderableNavListItem';
import { useReorderSensors } from '@/hooks/useReorderSensors';
import { getMoveOrders } from '@/util/getMoveOrders';
import { reorderIds } from '@/util/reorderIds';
import { getItemVariant } from './helper/getItemVariant';
import './ReorderableNavList.css';

type Props = {
  items: { id: string; label: string; isChecked: boolean }[];
  activeId: string | null;
  onSelect: (id: string) => void;
  onReorder: (orderedIds: string[]) => void;
  newItem: { label: string; onClick: () => void } | null;
  newItemRef: Ref<HTMLButtonElement>;
  menuZIndex: number | null;
};

export const ReorderableNavList: FCProps<Props> = ({
  items,
  activeId,
  onSelect,
  onReorder,
  newItem,
  newItemRef,
  menuZIndex,
}) => {
  const sensors = useReorderSensors();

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
                variant={getItemVariant(item.id, activeId, item.isChecked)}
                onSelect={onSelect}
                moveOrders={getMoveOrders(itemIds, [item.id], item.id, itemIds)}
                menuZIndex={menuZIndex}
                onMove={onReorder}
              />
            ))}
          </div>
        </SortableContext>
      </DndContext>
      {newItem && (
        <NewItemBtn
          ref={newItemRef}
          variant='footer'
          label={newItem.label}
          suppressAnimation
          onClick={newItem.onClick}
        />
      )}
    </GlassPanel>
  );
};
