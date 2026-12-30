import { FCProps } from '@/types/fcProps.type';
import type { BaseEntityType } from '@domain';
import { cn } from '@/util/className';
import { useTableColor } from '@/data-access-layer';
import { SortableRow } from '@/components/SortableRow';
import type { MoveOrders } from '@/util/getMoveOrders';
import { EncounterEntityImage } from '../../../EncounterEntityImage/EncounterEntityImage';
import type { SelectionModifiers } from '../../../../helper/applySelectionClick';
import { buildQueueEntryStyle } from './helper/buildQueueEntryStyle';
import { describeQueueEntryLook } from './helper/describeQueueEntryLook';
import { getAriaCurrent } from './helper/getAriaCurrent';
import { getImageAriaLabel } from './helper/getImageAriaLabel';
import { getMenuHeading } from './helper/getMenuHeading';
import { getQueueEntryEntityType } from './helper/getQueueEntryEntityType';
import { QUEUE_ENTRY_IMAGE_SIZE } from './EncounterQueueEntry.constants';
import { EncounterQueueEventTile } from './components/EncounterQueueEventTile/EncounterQueueEventTile';
import { EncounterQueueEntryTempFrame } from './components/EncounterQueueEntryTempFrame';
import './EncounterQueueEntry.css';

type KindProps =
  | {
      kind: 'combatant';
      id: string;
      name: string;
      imageId: string | null;
      entity: { entityType: BaseEntityType } | null;
      maxHp: number | null;
      currentHp: number | null;
      tempHp: number;
      defeated: boolean;
    }
  | { kind: 'event'; id: string; name: string };

type Props = {
  selected: boolean;
  otherDraggedCount: number;
  onSelect: (id: string, modifiers: SelectionModifiers) => void;
  moveBlockSize: number;
  moveOrders: MoveOrders;
  onMove: (orderedIds: string[]) => void;
} & KindProps;

export const EncounterQueueEntry: FCProps<Props> = (props) => {
  const { id, name, selected, otherDraggedCount, onSelect } = props;
  const { moveBlockSize, moveOrders, onMove } = props;
  const menuHeading = getMenuHeading(moveBlockSize);
  const { hp, imageLook } = describeQueueEntryLook(props);
  const imageClassName = cn(
    'encounter-queue-entry-image',
    `encounter-queue-entry-image--${imageLook}`,
  );

  const ariaCurrent = getAriaCurrent(selected);
  const imageAriaLabel = getImageAriaLabel(imageLook);
  const nameColor = useTableColor(getQueueEntryEntityType(props));

  const onEntryClick = (event: React.MouseEvent<HTMLDivElement>) => {
    onSelect(id, {
      shift: event.shiftKey,
      toggle: event.metaKey || event.ctrlKey,
    });
  };

  return (
    <SortableRow
      sortableId={id}
      rowName={name}
      handleLook='solid'
      style={buildQueueEntryStyle(hp, nameColor)}
      className='encounter-queue-entry'
      aria-current={ariaCurrent ?? undefined}
      onClick={onEntryClick}
      title={name}
      moveOrders={moveOrders}
      menuHeading={menuHeading}
      menuZIndex={null}
      onMove={onMove}
    >
      <div className={imageClassName} aria-label={imageAriaLabel ?? undefined}>
        {props.kind === 'event' ? (
          <EncounterQueueEventTile />
        ) : (
          <EncounterEntityImage
            imageId={props.imageId}
            entityType={props.entity?.entityType ?? null}
            size={QUEUE_ENTRY_IMAGE_SIZE}
          />
        )}
        {imageLook === 'tint' && (
          <div
            className='encounter-queue-entry-tint'
            aria-label='Damage tint'
          />
        )}
        {hp !== null && hp.tempShare > 0 && (
          <EncounterQueueEntryTempFrame share={hp.tempShare} />
        )}
      </div>

      <div className='encounter-queue-entry-name'>{name}</div>

      {otherDraggedCount > 0 && (
        <span className='encounter-queue-entry-badge'>
          +{otherDraggedCount}
        </span>
      )}
    </SortableRow>
  );
};
