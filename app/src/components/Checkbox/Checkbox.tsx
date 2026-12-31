import { FCProps } from '@/types/fcProps.type';
import { HtmlProps } from '@/types/htmlProps.type';
import './Checkbox.css';
import { cn } from '@/util/className';
import { GlassPanel } from '../GlassPanel/GlassPanel';
import { CheckIcon } from 'lucide-react';

/**
 * use width to define its dimensions
 */
export const Checkbox: FCProps<HtmlProps<'input'>> = ({
  className,
  ...props
}) => {
  return (
    <GlassPanel
      intensity='bright'
      className={cn('checkbox-container', className)}
    >
      <input
        type='checkbox'
        className='checkbox'
        // WKWebView skips a checkbox on Tab unless it has a tabindex.
        tabIndex={0}
        {...props}
      />

      <div className='checkbox-indicator'>
        <CheckIcon className='checkbox-icon' />

        <div className='checkbox-indicator-bg'></div>
      </div>
    </GlassPanel>
  );
};
