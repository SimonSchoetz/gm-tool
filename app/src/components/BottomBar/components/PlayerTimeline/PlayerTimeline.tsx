import { useState } from 'react';
import { RangeInput } from '@/components/RangeInput/RangeInput';
import { useAudioTracks } from '@/data-access-layer';
import {
  useAudioPlayer,
  useAudioPlayerTime,
} from '@/providers/AudioPlayerProvider';
import { findLoadedTrack } from '../../helper/findLoadedTrack';
import { getArrowSeek } from './helper/getArrowSeek';
import { getDragPreview, type Drag } from './helper/getDragPreview';
import { getTimelineView } from './helper/getTimelineView';
import './PlayerTimeline.css';

export const PlayerTimeline = () => {
  const { loadedTrackId, seek, previewPosition } = useAudioPlayer();
  const { position, duration } = useAudioPlayerTime();
  const { tracks } = useAudioTracks();
  const [drag, setDrag] = useState<Drag | null>(null);
  const loadedTrack = findLoadedTrack(tracks, loadedTrackId);
  const preview = getDragPreview(drag, loadedTrackId);
  const view = getTimelineView(
    loadedTrackId,
    position,
    duration,
    loadedTrack?.duration_ms ?? null,
  );
  const isSeekable = view.duration !== null;
  const max = view.duration ?? 0;

  const onChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const seconds = Number(event.target.value);
    if (drag === null) {
      seek(seconds);
    } else if (drag.trackId === loadedTrackId) {
      setDrag({ ...drag, seconds });
      previewPosition(seconds);
    }
  };

  // No pointer capture here: in WebKit it leaves the thumb following the hovering mouse after the release.
  const onPointerDown = () => {
    if (loadedTrackId === null) return;
    setDrag({ trackId: loadedTrackId, seconds: null });
  };

  const onPointerUp = () => {
    previewPosition(null);
    if (preview !== null) seek(preview);
    setDrag(null);
  };

  const onPointerCancel = () => {
    previewPosition(null);
    setDrag(null);
  };

  const onKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    const target = getArrowSeek(event.key, position, view.duration);
    if (target === null) return;
    event.preventDefault();
    seek(target);
  };

  return (
    <div className='player-timeline'>
      <span className='player-timeline-time list-tint-text'>
        {view.playedText}
      </span>
      <RangeInput
        className='player-timeline-line'
        aria-label='Position'
        aria-valuetext={view.valueText}
        progress={view.progress}
        min={0}
        max={max}
        step='any'
        value={view.value}
        disabled={!isSeekable}
        onChange={onChange}
        onPointerDown={onPointerDown}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerCancel}
        onKeyDown={onKeyDown}
      />
      <span className='player-timeline-time list-tint-text'>
        {view.durationText}
      </span>
    </div>
  );
};
