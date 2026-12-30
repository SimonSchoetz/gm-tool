import * as playlistDb from '@db/playlist';
import * as playlistTrackDb from '@db/playlist-track';
import type { Playlist, UpdatePlaylistInput } from '@db/playlist';
import {
  playlistCreateError,
  playlistDeleteError,
  playlistLoadError,
  playlistReorderError,
  playlistUpdateError,
} from '@domain';
import type { PlaylistPlace } from '@domain/playlists';

// A playlist with the tracks in it, in play order.
export type PlaylistWithTracks = Playlist & { trackIds: string[] };

export const getPlaylists = async (): Promise<PlaylistWithTracks[]> => {
  try {
    const playlists = await playlistDb.getAll();
    const memberships = await playlistTrackDb.getAll();
    return playlists.map((playlist) => ({
      ...playlist,
      trackIds: memberships
        .filter(({ playlist_id }) => playlist_id === playlist.id)
        .map(({ track_id }) => track_id),
    }));
  } catch (cause) {
    throw playlistLoadError(cause);
  }
};

// Appends in the order given; a track already in the playlist keeps its place.
export const addTracksToPlaylist = async (
  playlistId: string,
  trackIds: string[],
): Promise<void> => {
  try {
    for (const trackId of trackIds) {
      await playlistTrackDb.create(playlistId, trackId);
    }
  } catch (cause) {
    throw playlistUpdateError(playlistId, cause);
  }
};

export const removeTrackFromPlaylist = async (
  playlistId: string,
  trackId: string,
): Promise<void> => {
  try {
    await playlistTrackDb.remove(playlistId, trackId);
  } catch (cause) {
    throw playlistUpdateError(playlistId, cause);
  }
};

export const reorderPlaylistTracks = async (
  playlistId: string,
  orderedTrackIds: string[],
): Promise<void> => {
  try {
    // A track an upload appended after the order was made keeps its place behind it.
    const memberships = (await playlistTrackDb.getAll()).filter(
      ({ playlist_id, track_id }) =>
        playlist_id === playlistId && orderedTrackIds.includes(track_id),
    );
    await playlistTrackDb.updateSortOrders(
      memberships.map(({ id, track_id }) => ({
        id,
        sort_order: orderedTrackIds.indexOf(track_id),
      })),
    );
  } catch (cause) {
    throw playlistUpdateError(playlistId, cause);
  }
};

export const createPlaylist = async (): Promise<string> => {
  try {
    return await playlistDb.create();
  } catch (cause) {
    throw playlistCreateError(cause);
  }
};

export const updatePlaylist = async (
  id: string,
  data: UpdatePlaylistInput,
): Promise<void> => {
  try {
    await playlistDb.update(id, data);
  } catch (cause) {
    throw playlistUpdateError(id, cause);
  }
};

export const savePlaylistPlace = async (
  id: string,
  place: PlaylistPlace | null,
): Promise<void> => {
  try {
    await playlistDb.updatePlace(
      id,
      place?.trackId ?? null,
      Math.round((place?.seconds ?? 0) * 1000),
    );
  } catch (cause) {
    throw playlistUpdateError(id, cause);
  }
};

export const reorderPlaylists = async (orderedIds: string[]): Promise<void> => {
  try {
    await playlistDb.updateSortOrders(
      orderedIds.map((id, index) => ({ id, sort_order: index })),
    );
  } catch (cause) {
    throw playlistReorderError(cause);
  }
};

export const deletePlaylist = async (id: string): Promise<void> => {
  try {
    await playlistDb.remove(id);
  } catch (cause) {
    throw playlistDeleteError(id, cause);
  }
};
