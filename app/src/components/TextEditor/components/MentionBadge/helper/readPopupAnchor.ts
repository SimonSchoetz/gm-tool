import type { PopupPlacement, PopupPosition } from '../../../../MentionPopup';

// Where a badge's popup opens: from the badge's lower edge, or, for a badge below the middle of the window, upwards from its upper edge.
export const readPopupAnchor = (
  badge: HTMLElement,
): { position: PopupPosition; placement: PopupPlacement } => {
  const rect = badge.getBoundingClientRect();
  const placement: PopupPlacement =
    rect.top > window.innerHeight / 2 ? 'above' : 'below';
  const y = placement === 'below' ? rect.bottom : rect.top;
  return { position: { x: rect.left, y }, placement };
};
