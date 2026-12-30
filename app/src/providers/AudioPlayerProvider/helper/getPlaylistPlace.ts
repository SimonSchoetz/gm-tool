import type { PlaylistPlace } from '@domain/playlists';
import { getFollower } from './getPlayingOrder';

// The place a playlist is left at: a loaded track removed from it gives way to the start of the one that followed it.
export const getPlaylistPlace = (
  members: string[],
  order: string[],
  loadedId: string,
  seconds: number,
): PlaylistPlace | null => {
  if (members.includes(loadedId)) return { trackId: loadedId, seconds };
  const follower = getFollower(members, order, loadedId);
  return follower === null ? null : { trackId: follower, seconds: 0 };
};
