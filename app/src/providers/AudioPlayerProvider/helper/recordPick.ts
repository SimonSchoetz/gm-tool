import type { ShuffleOrder } from './getNextInOrder';

export const recordPick = (
  order: ShuffleOrder,
  id: string,
  ids: string[],
): ShuffleOrder => {
  const history = [...order.history.slice(0, order.cursor + 1), id];
  const isRoundOver = ids.every((each) => order.round.includes(each));
  const round = isRoundOver ? [id] : [...order.round, id];
  return { history, cursor: history.length - 1, round };
};
