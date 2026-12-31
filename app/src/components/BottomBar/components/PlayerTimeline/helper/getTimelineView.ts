import { formatDuration } from '@/util/formatDuration';
import { MS_PER_SECOND } from '@domain/audio-tracks';
import { getDurationSeconds } from '@/util/getDurationSeconds';
import { getProgressPercent } from '@/util/getProgressPercent';

type TimelineView = {
  playedText: string;
  durationText: string;
  valueText: string;
  value: number;
  duration: number | null;
  progress: number;
};

const formatSeconds = (seconds: number | null): string =>
  formatDuration(seconds === null ? null : seconds * MS_PER_SECOND);

export const getTimelineView = (
  loadedTrackId: string | null,
  position: number,
  elementDuration: number | null,
  storedDurationMs: number | null,
): TimelineView => {
  const isLoaded = loadedTrackId !== null;
  const duration = isLoaded
    ? getDurationSeconds(elementDuration, storedDurationMs)
    : null;
  const value = Math.min(position, duration ?? 0);
  const playedText = formatSeconds(isLoaded ? position : null);
  const durationText = formatSeconds(duration);

  return {
    playedText,
    durationText,
    valueText: `${playedText} of ${durationText}`,
    value,
    duration,
    progress: getProgressPercent(position, duration) / 100,
  };
};
