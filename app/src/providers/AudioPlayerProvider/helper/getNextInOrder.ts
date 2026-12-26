// What shuffle remembers: the ids played, where in that history the player is, and the ids played in the current round.
export type ShuffleOrder = {
  history: string[];
  cursor: number;
  round: string[];
};

type NextInOrder = {
  // Null when the order has ended.
  id: string | null;
  order: ShuffleOrder | null;
};

const pickRandom = (ids: string[]): string =>
  ids[Math.floor(Math.random() * ids.length)];

// `order` is null without shuffle; `wraps` is whether the order starts over after its end.
export const getNextInOrder = (
  ids: string[],
  currentId: string,
  order: ShuffleOrder | null,
  wraps: boolean,
): NextInOrder => {
  if (order === null) {
    const following = ids.at(ids.indexOf(currentId) + 1) ?? null;
    return { id: following ?? (wraps ? ids[0] : null), order };
  }
  const ahead = order.history.at(order.cursor + 1) ?? null;
  if (ahead !== null) {
    return { id: ahead, order: { ...order, cursor: order.cursor + 1 } };
  }
  const unplayed = ids.filter((id) => !order.round.includes(id));
  const startsOver = unplayed.length === 0;
  if (startsOver && !wraps) return { id: null, order };
  // A new round does not open with the track that just played, unless it is the only one.
  const others = ids.filter((id) => id !== currentId);
  const candidates = startsOver ? (others.length > 0 ? others : ids) : unplayed;
  const id = pickRandom(candidates);
  const history = [...order.history, id];
  const round = startsOver ? [id] : [...order.round, id];
  return { id, order: { history, cursor: history.length - 1, round } };
};
