import { MS_PER_SECOND } from '@domain/audio-tracks';
import type { AudioTrack } from '@db/audio-track';
import { shownTrackName } from '@domain/audio-tracks';
import { getPlaylistStart, type PlayablePlaylist } from '@domain/playlists';
import { formatDuration } from '@/util/formatDuration';

export const getPickerDetail = (
  playlist: PlayablePlaylist,
  tracks: AudioTrack[],
  playingTrackId: string | null,
): string => {
  const nameOf = (trackId: string): string =>
    shownTrackName(tracks.find(({ id }) => id === trackId)?.name ?? null);
  const start = getPlaylistStart(playlist);
  if (start === null) return 'No tracks yet';
  if (playingTrackId !== null) return `Playing · ${nameOf(playingTrackId)}`;
  const isContinued =
    playlist.starts_with === 'resume' &&
    playlist.resume_track_id === start.trackId;
  return isContinued
    ? `Continues · ${nameOf(start.trackId)} ${formatDuration(start.seconds * MS_PER_SECOND)}`
    : `From the start · ${nameOf(start.trackId)}`;
};
