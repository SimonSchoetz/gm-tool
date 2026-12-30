import * as playlistDb from '@db/playlist';
import type { Playlist, UpdatePlaylistInput } from '@db/playlist';
import {
  playlistCreateError,
  playlistDeleteError,
  playlistLoadError,
  playlistReorderError,
  playlistUpdateError,
} from '@domain';

export const getPlaylists = async (): Promise<Playlist[]> => {
  try {
    return await playlistDb.getAll();
  } catch (cause) {
    throw playlistLoadError(cause);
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
