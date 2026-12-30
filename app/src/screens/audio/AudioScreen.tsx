import { Navigate, useParams, useRouterState } from '@tanstack/react-router';
import { GlassPanel } from '@/components/GlassPanel/GlassPanel';
import { useAudioPlayer } from '@/providers/AudioPlayerProvider';
import { AudioLibrary } from './components/AudioLibrary';
import { PlaylistColumn } from './components/PlaylistColumn';
import { PlaylistView } from './components/PlaylistView';
import './AudioScreen.css';

export const AudioScreen = () => {
  const { playlistId = null } = useParams({ strict: false });
  const isAtRoot = useRouterState({
    select: (state) => state.location.pathname === '/audio',
  });
  const { playlistId: playlistInBar } = useAudioPlayer();
  const barParams = { playlistId: playlistInBar ?? '' };
  const toOpen =
    playlistInBar === null ? (
      <Navigate to='/audio/tracks' replace />
    ) : (
      <Navigate to='/audio/playlists/$playlistId' params={barParams} replace />
    );
  // Keyed, so no playlist takes over the name typed into another.
  const view =
    playlistId === null ? <AudioLibrary /> : <PlaylistView key={playlistId} />;

  return (
    <GlassPanel className='audio-screen'>
      <PlaylistColumn />
      {view}
      {isAtRoot && toOpen}
    </GlassPanel>
  );
};
