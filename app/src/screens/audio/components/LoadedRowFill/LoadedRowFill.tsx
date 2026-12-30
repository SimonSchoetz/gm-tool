import { ListTint } from '@/components/ListTint/ListTint';
import { useBarPlaylist } from '@/hooks/useBarPlaylist';
import {
  useAudioPlayer,
  useAudioPlayerTime,
} from '@/providers/AudioPlayerProvider';
import { FCProps } from '@/types/fcProps.type';
import { cn } from '@/util/className';
import { getDurationSeconds } from '@/util/getDurationSeconds';
import { getProgressPercent } from '@/util/getProgressPercent';
import './LoadedRowFill.css';

type Props = { storedDurationMs: number | null };

// Rendered by the loaded row alone, so that only it follows the time.
export const LoadedRowFill: FCProps<Props> = ({ storedDurationMs }) => {
  const { position, duration } = useAudioPlayerTime();
  const { isPlaying } = useAudioPlayer();
  const playlist = useBarPlaylist();
  const percent = getProgressPercent(
    position,
    getDurationSeconds(duration, storedDurationMs),
  );

  return (
    <ListTint color={playlist?.color ?? null}>
      <span
        aria-hidden='true'
        className={cn(
          'loaded-row-fill',
          isPlaying && 'loaded-row-fill--playing',
        )}
        style={
          { '--loaded-row-fill-progress': `${percent}%` } as React.CSSProperties
        }
      />
    </ListTint>
  );
};
