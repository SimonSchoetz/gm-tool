import './Input.css';
import { cn } from '@/util/className';
import { FCProps } from '@/types/fcProps.type';
import { HtmlProps } from '@/types/htmlProps.type';
import { useTypingAttributes } from '@/hooks/useTypingAttributes';
import { useBorderFx } from '@/hooks/useBorderFx';

type Props = HtmlProps<'input'> & {
  reflectsLight?: boolean;
};

export const Input: FCProps<Props> = ({
  className,
  reflectsLight = true,
  ref,
  ...props
}) => {
  const valueTitle = props.value?.toString();
  const typingAttributes = useTypingAttributes();
  const borderRef = useBorderFx<HTMLInputElement>(
    reflectsLight && !props.disabled,
    ref ?? null,
  );

  return (
    <input
      ref={borderRef}
      className={cn('input', reflectsLight && 'input--framed', className)}
      title={valueTitle}
      data-border-fx-bottom-only=''
      {...typingAttributes}
      {...props}
    />
  );
};
