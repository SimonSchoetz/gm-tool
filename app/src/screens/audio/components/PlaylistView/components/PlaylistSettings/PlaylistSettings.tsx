import { useState } from 'react';
import {
  ChevronDown as ChevronDownIcon,
  ChevronUp as ChevronUpIcon,
  Settings as SettingsIcon,
} from 'lucide-react';
import type { Playlist } from '@db/playlist';
import { shownTrackName } from '@domain/audio-tracks';
import { shownPlaylistName } from '@domain/playlists';
import { ActionContainer } from '@/components/ActionContainer/ActionContainer';
import { ColorInput } from '@/components/ColorInput';
import { ListTint } from '@/components/ListTint/ListTint';
import { useAudioTracks, usePlaylists } from '@/data-access-layer';
import { SegmentedChoice } from './components/SegmentedChoice/SegmentedChoice';
import { getPlaylistTracks } from '../../helper/getPlaylistTracks';
import { useRoutedPlaylist } from '@/hooks/useRoutedPlaylist';
import { getSettingsSummary } from './helper/getSettingsSummary';
import { getShuffleValue } from './helper/getShuffleValue';
import { getStartSentence } from './helper/getStartSentence';
import './PlaylistSettings.css'; // after ActionContainer: .playlist-settings-summary ties with .action-container on color

const STARTS_WITH_OPTIONS = [
  { value: 'first' as const, label: 'First track' },
  { value: 'resume' as const, label: 'Where it stopped' },
];
const COMES_IN_OPTIONS = [
  { value: 'crossfade' as const, label: 'Cross-fade' },
  { value: 'full' as const, label: 'Full volume' },
];
const BETWEEN_OPTIONS = [
  { value: 'crossfade' as const, label: 'Cross-fade' },
  { value: 'none' as const, label: 'No fade' },
];
const SHUFFLE_OPTIONS = [
  { value: 'off' as const, label: 'Off' },
  { value: 'on' as const, label: 'On' },
];
const REPEAT_OPTIONS = [
  { value: 'off' as const, label: 'Off' },
  { value: 'all' as const, label: 'All tracks' },
  { value: 'one' as const, label: 'This track' },
];

export const PlaylistSettings = () => {
  const playlist = useRoutedPlaylist();
  const { updateSettings, updateNameAndColor } = usePlaylists();
  const { tracks } = useAudioTracks();
  const [isOpen, setIsOpen] = useState(false);

  if (playlist === null) return;

  const playlistName = shownPlaylistName(playlist.name);
  const firstTrack = getPlaylistTracks(playlist.trackIds, tracks).at(0) ?? null;
  const firstTrackName = firstTrack && shownTrackName(firstTrack.name);
  const { starts_with, comes_in, between_tracks, repeat_mode } = playlist;
  const summary = getSettingsSummary(starts_with, comes_in);
  const startSentence = getStartSentence(
    starts_with,
    comes_in,
    playlistName,
    firstTrackName,
  );
  const shuffle = getShuffleValue(playlist.shuffle);
  const chevron = isOpen ? <ChevronUpIcon /> : <ChevronDownIcon />;

  const onToggle = () => {
    setIsOpen((open) => !open);
  };

  const onChange = (settings: Parameters<typeof updateSettings>[1]) => {
    updateSettings(playlist.id, settings);
  };

  const onColorChange = (color: string) => {
    updateNameAndColor(playlist.id, { color });
  };

  const onStartsWithChange = (value: Playlist['starts_with']) => {
    onChange({ starts_with: value });
  };

  const onComesInChange = (value: Playlist['comes_in']) => {
    onChange({ comes_in: value });
  };

  const onBetweenChange = (value: Playlist['between_tracks']) => {
    onChange({ between_tracks: value });
  };

  const onShuffleChange = (value: 'off' | 'on') => {
    onChange({ shuffle: Number(value === 'on') });
  };

  const onRepeatChange = (value: Playlist['repeat_mode']) => {
    onChange({ repeat_mode: value });
  };

  return (
    <div className='playlist-settings'>
      <ActionContainer
        label={summary}
        type='button'
        className='playlist-settings-summary'
        aria-expanded={isOpen}
        onClick={onToggle}
      >
        <ListTint color={playlist.color}>
          <SettingsIcon className='playlist-settings-icon' />
        </ListTint>
        <span className='playlist-settings-text clip-text'>{summary}</span>
        {chevron}
      </ActionContainer>
      {isOpen && (
        <div className='playlist-settings-body'>
          <SegmentedChoice
            legend='Starts with'
            options={STARTS_WITH_OPTIONS}
            value={starts_with}
            onChange={onStartsWithChange}
          />
          <SegmentedChoice
            legend='Comes in with'
            options={COMES_IN_OPTIONS}
            value={comes_in}
            onChange={onComesInChange}
          />
          <p className='playlist-settings-sentence'>{startSentence}</p>
          <SegmentedChoice
            legend='Between tracks'
            options={BETWEEN_OPTIONS}
            value={between_tracks}
            onChange={onBetweenChange}
          />
          <SegmentedChoice
            legend='Shuffle'
            options={SHUFFLE_OPTIONS}
            value={shuffle}
            onChange={onShuffleChange}
          />
          <SegmentedChoice
            legend='Repeat'
            options={REPEAT_OPTIONS}
            value={repeat_mode}
            onChange={onRepeatChange}
          />
          <p className='playlist-settings-sentence'>
            Shuffle and repeat are set like this each time {playlistName}{' '}
            starts. Changing them in the audio bar does not change them here.
          </p>
          <ColorInput
            label='Color'
            value={playlist.color}
            onChange={onColorChange}
          />
        </div>
      )}
    </div>
  );
};
