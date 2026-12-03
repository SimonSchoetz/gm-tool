import type { EntityType } from '@domain';
import { AnchoredPopup } from '@/components/AnchoredPopup/AnchoredPopup';
import { PopupSurface } from '@/components/PopupSurface/PopupSurface';
import { FCProps } from '@/types/fcProps.type';
import { ScreensEntityActions } from '../../../ScreensEntityActions';
import './EntityActionsPopup.css';

type Props = {
  entityType: EntityType;
  entityId: string;
  adventureId: string;
  getAnchorRect: React.ComponentProps<typeof AnchoredPopup>['getAnchorRect'];
  onDismiss: (event: MouseEvent | KeyboardEvent) => void;
  onClose: () => void;
};

// Below the gear with its right edge on the gear's, so the gear stays visible and clickable.
export const EntityActionsPopup: FCProps<Props> = ({
  entityType,
  entityId,
  adventureId,
  getAnchorRect,
  onDismiss,
  onClose,
}) => (
  <AnchoredPopup
    getAnchorRect={getAnchorRect}
    onDismiss={onDismiss}
    side='below-end'
  >
    <PopupSurface>
      <ul className='entity-actions-popup--rows'>
        <ScreensEntityActions
          entityType={entityType}
          entityId={entityId}
          adventureId={adventureId}
          afterDelete='go-to-list'
          onChoose={onClose}
        />
      </ul>
    </PopupSurface>
  </AnchoredPopup>
);
