import type { PlaylistPlace } from '@domain/playlists';
import { getFollower } from './getPlayingOrder';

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
