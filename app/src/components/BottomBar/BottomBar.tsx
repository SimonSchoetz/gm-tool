import { FCProps } from '@/types/fcProps.type';
import { HtmlProps } from '@/types/htmlProps.type';
import { MusicIcon } from 'lucide-react';
import { GlassPanel } from '../GlassPanel/GlassPanel';
// After `GlassPanel`: `.bottom-bar-content` ties with `.glass-panel` over `overflow`.
import './BottomBar.css';
import { ScreenNavBtn } from '../ScreenNavBtn';
import { PlayerTimeline } from './components/PlayerTimeline';
import { PlayerTrackName } from './components/PlayerTrackName';
import { PlayerTransport } from './components/PlayerTransport/PlayerTransport';
import { PlayerVolume } from './components/PlayerVolume/PlayerVolume';

type Props = HtmlProps<'footer'>;

export const BottomBar: FCProps<Props> = ({ ...props }) => {
  return (
    <footer {...props}>
      <GlassPanel className='bottom-bar-content'>
        <ScreenNavBtn
          label='Audio'
          icon={<MusicIcon />}
          to='/audio'
          variant='icon'
        />
        <PlayerTransport />
        <PlayerTimeline />
        <PlayerVolume />
        <PlayerTrackName />
      </GlassPanel>
    </footer>
  );
};
