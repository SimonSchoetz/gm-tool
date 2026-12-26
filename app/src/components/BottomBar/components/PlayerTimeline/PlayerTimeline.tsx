import { useState } from 'react';
import { RangeInput } from '@/components/RangeInput/RangeInput';
import { useAudioTracks } from '@/data-access-layer';
import {
  useAudioPlayer,
  useAudioPlayerTime,
} from '@/providers/AudioPlayerProvider';
import { getArrowSeek } from './helper/getArrowSeek';
import { getTimelineView } from './helper/getTimelineView';
import './PlayerTimeline.css';

// A drag on the position line: it belongs to the track that was loaded when it began.
type Drag = { trackId: string; seconds: number | null };

export const PlayerTimeline = () => {
  const { loadedTrackId, seek } = useAudioPlayer();
  const { position, duration } = useAudioPlayerTime();
  const { tracks } = useAudioTracks();
  const [drag, setDrag] = useState<Drag | null>(null);
  const loadedTrack =
    tracks.find((track) => track.id === loadedTrackId) ?? null;
  const preview = drag?.trackId === loadedTrackId ? drag.seconds : null;
  const view = getTimelineView(
    loadedTrackId,
    preview ?? position,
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
    }
  };

  const onPointerDown = (event: React.PointerEvent<HTMLInputElement>) => {
    if (loadedTrackId === null) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    setDrag({ trackId: loadedTrackId, seconds: null });
  };

  const onPointerUp = () => {
    if (preview !== null) seek(preview);
    setDrag(null);
  };

  const onPointerCancel = () => {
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
      <span className='player-timeline-time'>{view.playedText}</span>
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
      <span className='player-timeline-time'>{view.durationText}</span>
    </div>
  );
};
