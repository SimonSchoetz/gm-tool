import { formatDuration } from '@/util/formatDuration';

const MS_PER_SECOND = 1000;

type TimelineView = {
  playedText: string;
  durationText: string;
  // What a screen reader reads for the position line.
  valueText: string;
  value: number;
  // In seconds; null while the line cannot be used.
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
  const storedDuration =
    storedDurationMs === null ? null : storedDurationMs / MS_PER_SECOND;
  const duration = isLoaded ? (elementDuration ?? storedDuration) : null;
  const length = duration ?? 0;
  const value = Math.min(position, length);
  const playedText = formatSeconds(isLoaded ? position : null);
  const durationText = formatSeconds(duration);

  return {
    playedText,
    durationText,
    valueText: `${playedText} of ${durationText}`,
    value,
    duration,
    progress: length === 0 ? 0 : value / length,
  };
};
