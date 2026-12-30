import { Navigate, useParams, useRouterState } from '@tanstack/react-router';
import { GlassPanel } from '@/components/GlassPanel/GlassPanel';
import { AudioLibrary } from './components/AudioLibrary';
import { PlaylistColumn } from './components/PlaylistColumn/PlaylistColumn';
import { PlaylistView } from './components/PlaylistView/PlaylistView';
import './AudioScreen.css';

export const AudioScreen = () => {
  const { playlistId = null } = useParams({ strict: false });
  const isAtRoot = useRouterState({
    select: (state) => state.location.pathname === '/audio',
  });
  // Keyed, so no playlist takes over the name typed into another.
  const view =
    playlistId === null ? <AudioLibrary /> : <PlaylistView key={playlistId} />;

  return (
    <GlassPanel className='audio-screen'>
      <PlaylistColumn />
      {view}
      {isAtRoot && <Navigate to='/audio/tracks' replace />}
    </GlassPanel>
  );
};
