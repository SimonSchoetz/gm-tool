import { useAudioTracks } from '@/data-access-layer';
import { useAudioPlayer } from '@/providers/AudioPlayerProvider';
import { cn } from '@/util/className';
import { getNameView } from './helper/getNameView';
import './PlayerTrackName.css';

export const PlayerTrackName = () => {
  const { loadedTrackId, hasFailed } = useAudioPlayer();
  const { tracks } = useAudioTracks();
  const loadedTrack =
    tracks.find((track) => track.id === loadedTrackId) ?? null;
  const { text, look, announcement } = getNameView(loadedTrack, hasFailed);

  return (
    <div
      className={cn('player-track-name', look && `player-track-name--${look}`)}
    >
      <span>{text}</span>
      {/* Always mounted: a live region that appears with its text is not read. */}
      <span role='status' className='player-track-name-status'>
        {announcement}
      </span>
    </div>
  );
};
