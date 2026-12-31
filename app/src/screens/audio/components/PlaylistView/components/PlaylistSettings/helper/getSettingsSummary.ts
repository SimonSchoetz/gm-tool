import type { Playlist } from '@db/playlist';

export const getSettingsSummary = (
  startsWith: Playlist['starts_with'],
  comesIn: Playlist['comes_in'],
): string => {
  const start =
    startsWith === 'first' ? 'with the first track' : 'where it stopped';
  const entry = comesIn === 'full' ? 'at full volume' : 'with a cross-fade';
  return `Starts ${start}, ${entry}`;
};
