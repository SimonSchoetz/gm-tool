import { reorderIdsAsBlock } from './reorderIdsAsBlock';

export type MoveOrders = {
  top: string[] | null;
  up: string[] | null;
  down: string[] | null;
  bottom: string[] | null;
};

export const getMoveOrders = (
  ids: string[],
  blockIds: string[],
  clickedId: string,
  shownIds: string[],
): MoveOrders => {
  const clickedAt = shownIds.indexOf(clickedId);
  const isOutsideBlock = (id: string) => !blockIds.includes(id);
  const above = shownIds.slice(0, clickedAt).filter(isOutsideBlock);
  const below = shownIds.slice(clickedAt + 1).filter(isOutsideBlock);

  const toOrder = (overId: string | null): string[] | null => {
    const order = reorderIdsAsBlock(
      ids,
      blockIds,
      clickedId,
      overId ?? clickedId,
    );
    const shownOrder = order.filter((id) => shownIds.includes(id));
    return shownOrder.every((id, index) => id === shownIds[index])
      ? null
      : order;
  };

  return {
    top: toOrder(above.at(0) ?? null),
    up: toOrder(above.at(-1) ?? null),
    down: toOrder(below.at(0) ?? null),
    bottom: toOrder(below.at(-1) ?? null),
  };
};
