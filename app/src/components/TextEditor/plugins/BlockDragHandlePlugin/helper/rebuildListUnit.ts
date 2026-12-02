import { $createListItemNode } from '@lexical/list';
import type { ListItemNode } from '@lexical/list';
import { unitItems, type UnitItem } from './unitItems';

// Rebuilds a list item and its sub-items as detached items in document order, the unit's own item first at depth 0, each taking over the children of the original, so the text and inline formatting stay, and its check state. The originals are left childless for the caller to remove.
export const rebuildListUnit = (item: ListItemNode): UnitItem[] =>
  unitItems(item, 0).map(({ item: original, relativeDepth }) => {
    const rebuilt = $createListItemNode(original.getChecked());
    rebuilt.append(...original.getChildren());
    return { item: rebuilt, relativeDepth };
  });
