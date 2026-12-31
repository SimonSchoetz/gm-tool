import type { AudioTrack } from '@db/audio-track';
import type { Playlist } from '@db/playlist';
import { shownPlaylistName } from '@domain/playlists';
import { getPickerDetail } from './getPickerDetail';

export const getPickerRow = (
  playlist: Playlist & { trackIds: string[] },
  tracks: AudioTrack[],
  bar: {
    playlistId: string | null;
    loadedTrackId: string | null;
    isPlaying: boolean;
  },
) => {
  const isInBar = playlist.id === bar.playlistId;
  return {
    name: shownPlaylistName(playlist.name),
    isInBar,
    detail: getPickerDetail(
      playlist,
      tracks,
      isInBar && bar.isPlaying ? bar.loadedTrackId : null,
    ),
  };
};
