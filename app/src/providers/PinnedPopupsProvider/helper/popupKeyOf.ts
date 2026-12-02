import type { PopupEntry } from '../popupEntry';

// useDraggable copies its initial position into state once, so the remount a changed position causes is what moves a re-anchored popup; a drag changes only that state.
export const popupKeyOf = ({ entityId, position }: PopupEntry): string =>
  `${entityId}-${position.x}-${position.y}`;
