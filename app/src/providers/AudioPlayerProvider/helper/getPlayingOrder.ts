export const getFollower = (
  members: string[],
  order: string[],
  id: string,
): string | null =>
  order.slice(order.indexOf(id) + 1).find((each) => members.includes(each)) ??
  null;

// The order a playlist plays in: its tracks, plus the loaded one that was removed from it, kept before the track that followed it.
export const getPlayingOrder = (
  members: string[],
  previousOrder: string[],
  loadedId: string,
): string[] => {
  if (members.includes(loadedId)) return members;
  const follower = getFollower(members, previousOrder, loadedId);
  const at = follower === null ? members.length : members.indexOf(follower);
  return members.toSpliced(at, 0, loadedId);
};
