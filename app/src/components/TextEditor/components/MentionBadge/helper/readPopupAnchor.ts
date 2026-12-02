import type { PopupPlacement, PopupPosition } from '../../../../MentionPopup';

export const readPopupAnchor = (
  badge: HTMLElement,
): { position: PopupPosition; placement: PopupPlacement } => {
  const rect = badge.getBoundingClientRect();
  const placement: PopupPlacement =
    rect.top > window.innerHeight / 2 ? 'above' : 'below';
  const y = placement === 'below' ? rect.bottom : rect.top;
  return { position: { x: rect.left, y }, placement };
};
