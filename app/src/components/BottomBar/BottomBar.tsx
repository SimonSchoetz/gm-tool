import { FCProps } from '@/types/fcProps.type';
import { HtmlProps } from '@/types/htmlProps.type';
import { MusicIcon } from 'lucide-react';
import './BottomBar.css';
import { GlassPanel } from '../GlassPanel/GlassPanel';
import { ScreenNavBtn } from '../ScreenNavBtn';

type Props = HtmlProps<'footer'>;

export const BottomBar: FCProps<Props> = ({ ...props }) => {
  return (
    <footer {...props}>
      <GlassPanel className='bottom-bar-content'>
        <div className='bottom-bar-btn'>
          <ScreenNavBtn label='Audio' icon={<MusicIcon />} to='/audio' />
        </div>
      </GlassPanel>
    </footer>
  );
};
