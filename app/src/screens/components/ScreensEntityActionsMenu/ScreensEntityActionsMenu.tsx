import { useEffect, useRef, useState } from 'react';
import { useParams } from '@tanstack/react-router';
import { SettingsIcon } from 'lucide-react';
import { entityTypeLabel, type EntityType } from '@domain';
import { ClickableIcon } from '@/components/ClickableIcon/ClickableIcon';
import { FCProps } from '@/types/fcProps.type';
import { EntityActionsPopup } from './components/EntityActionsPopup/EntityActionsPopup';
import { getEntityRouteId } from './helper/getEntityRouteId';

type Props = { entityType: EntityType };

export const ScreensEntityActionsMenu: FCProps<Props> = ({ entityType }) => {
  const params = useParams({ strict: false });
  const gearRef = useRef<HTMLButtonElement | null>(null);
  const [isOpen, setIsOpen] = useState(false);

  // The popup is placed from the gear's rect as read at its last render, which a window resize leaves stale.
  useEffect(() => {
    if (!isOpen) return;
    const closeOnResize = () => {
      setIsOpen(false);
    };
    window.addEventListener('resize', closeOnResize);
    return () => {
      window.removeEventListener('resize', closeOnResize);
    };
  }, [isOpen]);

  const onGearClick = () => {
    setIsOpen((prev) => !prev);
  };

  const onClose = () => {
    setIsOpen(false);
  };

  const getAnchorRect = () => gearRef.current?.getBoundingClientRect() ?? null;

  const entityId = getEntityRouteId(entityType, params);
  const adventureId = params.adventureId ?? '';
  const gearLabel = `${entityTypeLabel(entityType)} actions`;

  return (
    <>
      <ClickableIcon
        ref={gearRef}
        icon={<SettingsIcon />}
        label={gearLabel}
        onClick={onGearClick}
      />
      {isOpen && (
        <EntityActionsPopup
          entityType={entityType}
          entityId={entityId}
          adventureId={adventureId}
          getAnchorRect={getAnchorRect}
          openerRef={gearRef}
          onClose={onClose}
        />
      )}
    </>
  );
};
