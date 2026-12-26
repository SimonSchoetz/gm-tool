import type { ShuffleOrder } from './getNextInOrder';

type PreviousInOrder = {
  // Null at the start of the order.
  id: string | null;
  order: ShuffleOrder | null;
};

// Without shuffle the order is the ids' own; with it, what was played.
export const getPreviousInOrder = (
  ids: string[],
  currentId: string,
  order: ShuffleOrder | null,
): PreviousInOrder => {
  const played = order?.history ?? ids;
  const index = order?.cursor ?? ids.indexOf(currentId);
  if (index <= 0) return { id: null, order };
  return {
    id: played[index - 1],
    order: order && { ...order, cursor: index - 1 },
  };
};
