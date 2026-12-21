import { useRef } from 'react';
import { CalendarIcon } from 'lucide-react';
import { cn } from '@/util/className';
import { FCProps } from '@/types/fcProps.type';
import { HtmlProps } from '@/types/htmlProps.type';
import { ClickableIcon } from '../ClickableIcon/ClickableIcon';
import { canFieldReflectLight, useBorderFx } from '@/hooks/useBorderFx';
import './DateInput.css';

type DateInputProps = Omit<HtmlProps<'input'>, 'type'>;

export const DateInput: FCProps<DateInputProps> = ({ className, ...props }) => {
  const inputRef = useRef<HTMLInputElement>(null);

  const borderRef = useBorderFx<HTMLDivElement>(
    canFieldReflectLight(props) ? 'bottom-until-active' : null,
    null,
  );

  const onOpenPicker = () => {
    inputRef.current?.showPicker();
  };

  return (
    <div ref={borderRef} className={cn('date-input-wrapper', className)}>
      <input ref={inputRef} type='date' className='date-input' {...props} />
      <ClickableIcon
        icon={<CalendarIcon className='date-input-icon' />}
        label='Open date picker'
        title='Open date picker'
        onClick={onOpenPicker}
      />
    </div>
  );
};
