import type { Playlist } from '@db/playlist';

export const getStartSentence = (
  startsWith: Playlist['starts_with'],
  comesIn: Playlist['comes_in'],
  playlistName: string,
  firstTrackName: string | null,
): string => {
  const what =
    startsWith === 'first'
      ? `starts with “${firstTrackName ?? 'its first track'}”`
      : 'continues where it stopped';
  return comesIn === 'full'
    ? `The old music drops away in half a second and ${playlistName} ${what}, at full volume at once.`
    : `The old music fades out over 3 seconds. After the first second ${playlistName} ${what} and fades in.`;
};
