import type { CSSProperties } from 'react';
import type { HtmlProps } from '@/types/htmlProps.type';
import { cn } from '@/util/className';
import './RangeInput.css';

type Props = {
  // Filled share of the track, 0 to 1.
  progress: number;
  orientation?: 'vertical';
} & Omit<HtmlProps<'input'>, 'type'>;

// A bare input: `Input` sets a tooltip and typing attributes that a slider must not have.
export const RangeInput = ({
  progress,
  orientation,
  className,
  style,
  ...props
}: Props) => (
  <input
    type='range'
    className={cn(
      'range-input',
      orientation && `range-input--${orientation}`,
      className,
    )}
    tabIndex={0}
    style={
      {
        ...style,
        '--range-input-progress': `${progress * 100}%`,
      } as CSSProperties
    }
    {...props}
  />
);
