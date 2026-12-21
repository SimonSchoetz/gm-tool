import type { ComponentProps } from 'react';
import type { ReorderableNavListItem } from '../components/ReorderableNavListItem/ReorderableNavListItem';

export const getItemVariant = (
  itemId: string,
  activeId: string | null,
  isChecked: boolean,
): ComponentProps<typeof ReorderableNavListItem>['variant'] => {
  if (itemId === activeId) return 'active';
  return isChecked ? 'checked' : null;
};
