import type { AudioTrack } from '@db/audio-track';
import { Input } from '@/components/Input/Input';
import { useAudioTracks } from '@/data-access-layer';
import { useSyncedInputValue } from '@/hooks/useSyncedInputValue';
import { useTypographicInput } from '@/hooks/useTypographicInput';
import { FCProps } from '@/types/fcProps.type';
import { blurOnEnter } from '@/util/blurOnEnter';
import { formatTrackLength } from '../../helper/formatTrackLength';
import './AudioTrackRow.css';

type Props = {
  track: AudioTrack;
  onNameFocus: (track: AudioTrack) => void;
  onNameBlur: (trackId: string) => void;
};

export const AudioTrackRow: FCProps<Props> = ({
  track,
  onNameFocus,
  onNameBlur,
}) => {
  const { updateTrack } = useAudioTracks();
  // The stored name, not the shown one: a blank name shows as the placeholder, but the field holds what the user typed.
  const { value, setValue, focusProps } = useSyncedInputValue(track.name ?? '');
  const { inputRef, handleChange } = useTypographicInput(value, (typed) => {
    setValue(typed);
    updateTrack(track.id, { name: typed });
  });
  const length = formatTrackLength(track.duration_ms);

  const onFocus = () => {
    focusProps.onFocus();
    onNameFocus(track);
  };

  const onBlur = () => {
    focusProps.onBlur();
    onNameBlur(track.id);
  };

  return (
    <li className='audio-track-row'>
      <Input
        ref={inputRef}
        className='audio-track-row-name'
        aria-label='Track name'
        placeholder='Untitled Track'
        value={value}
        onChange={handleChange}
        onFocus={onFocus}
        onBlur={onBlur}
        onKeyDown={blurOnEnter}
      />
      <span className='audio-track-row-length'>{length}</span>
    </li>
  );
};
