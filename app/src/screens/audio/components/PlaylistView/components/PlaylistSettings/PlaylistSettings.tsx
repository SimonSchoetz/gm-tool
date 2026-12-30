import { useState } from 'react';
import {
  ChevronDown as ChevronDownIcon,
  ChevronUp as ChevronUpIcon,
  Settings as SettingsIcon,
} from 'lucide-react';
import type { Playlist, UpdatePlaylistInput } from '@db/playlist';
import { ColorInput } from '@/components/ColorInput';
import { ListTint } from '@/components/ListTint/ListTint';
import { FCProps } from '@/types/fcProps.type';
import { SegmentedChoice } from '../SegmentedChoice/SegmentedChoice';
import { getSettingsSummary } from './helper/getSettingsSummary';
import { getStartSentence } from './helper/getStartSentence';
import './PlaylistSettings.css';

type Props = {
  playlist: Playlist;
  playlistName: string;
  firstTrackName: string | null;
  onChange: (settings: UpdatePlaylistInput) => void;
  onColorChange: (color: string) => void;
};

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

export const PlaylistSettings: FCProps<Props> = ({
  playlist,
  playlistName,
  firstTrackName,
  onChange,
  onColorChange,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const { starts_with, comes_in, between_tracks, repeat_mode } = playlist;
  const summary = getSettingsSummary(starts_with, comes_in);
  const startSentence = getStartSentence(
    starts_with,
    comes_in,
    playlistName,
    firstTrackName,
  );
  const shuffle = playlist.shuffle === 1 ? 'on' : 'off';
  const chevron = isOpen ? <ChevronUpIcon /> : <ChevronDownIcon />;

  const onToggle = () => {
    setIsOpen((open) => !open);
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
    onChange({ shuffle: value === 'on' ? 1 : 0 });
  };

  const onRepeatChange = (value: Playlist['repeat_mode']) => {
    onChange({ repeat_mode: value });
  };

  return (
    <div className='playlist-settings'>
      <button
        type='button'
        className='playlist-settings-summary'
        // WKWebView skips a button on Tab unless it has a tabindex.
        tabIndex={0}
        aria-expanded={isOpen}
        onClick={onToggle}
      >
        <ListTint color={playlist.color}>
          <SettingsIcon className='playlist-settings-icon' />
        </ListTint>
        <span className='playlist-settings-text clip-text'>{summary}</span>
        {chevron}
      </button>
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
