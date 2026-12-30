import { useBarPlaylist } from '@/hooks/useBarPlaylist';
import { FCProps } from '@/types/fcProps.type';
import { HtmlProps } from '@/types/htmlProps.type';
import { MusicIcon } from 'lucide-react';
import { GlassPanel } from '../GlassPanel/GlassPanel';
import { ListTint } from '../ListTint/ListTint';
// After `GlassPanel`: `.bottom-bar-content` ties with `.glass-panel` over `overflow`.
import './BottomBar.css';
import { ScreenNavBtn } from '../ScreenNavBtn';
import { PlayerTimeline } from './components/PlayerTimeline';
import { PlayerTrackName } from './components/PlayerTrackName';
import { PlayerTransport } from './components/PlayerTransport/PlayerTransport';
import { PlayerVolume } from './components/PlayerVolume';
import { PlaylistButton } from './components/PlaylistButton';

type Props = HtmlProps<'footer'>;

export const BottomBar: FCProps<Props> = ({ ...props }) => {
  const playlist = useBarPlaylist();

  return (
    <footer {...props}>
      <ListTint color={playlist?.color ?? null}>
        <GlassPanel className='bottom-bar-content'>
          <ScreenNavBtn
            label='Audio'
            icon={<MusicIcon />}
            to='/audio'
            variant='icon'
          />
          <PlaylistButton />
          <PlayerTransport />
          <PlayerTimeline />
          <PlayerVolume />
          <PlayerTrackName />
        </GlassPanel>
      </ListTint>
    </footer>
  );
};
