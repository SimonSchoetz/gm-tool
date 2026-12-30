export type MenuOpener = 'pointer' | 'keyboard';

type Press = {
  clickCount: number;
  isDragging: boolean;
  draggedSincePress: boolean;
};

export const getNextOpener = (
  openedBy: MenuOpener | null,
  { clickCount, isDragging, draggedSincePress }: Press,
): MenuOpener | null => {
  // A screen reader's click reports no clicks, like a key.
  const opener = clickCount > 0 ? 'pointer' : 'keyboard';
  if (isDragging || (opener === 'pointer' && draggedSincePress)) {
    return openedBy;
  }
  return openedBy === null ? opener : null;
};
