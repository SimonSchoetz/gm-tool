import type { ShuffleOrder } from './getNextInOrder';

export const pruneOrder = (
  order: ShuffleOrder,
  ids: string[],
): ShuffleOrder => {
  const isKept = (id: string): boolean => ids.includes(id);
  return {
    history: order.history.filter(isKept),
    cursor: order.history.slice(0, order.cursor + 1).filter(isKept).length - 1,
    round: order.round.filter(isKept),
  };
};
