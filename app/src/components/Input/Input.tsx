import './Input.css';
import { cn } from '@/util/className';
import { FCProps } from '@/types/fcProps.type';
import { HtmlProps } from '@/types/htmlProps.type';
import { useTypingAttributes } from '@/hooks/useTypingAttributes';
import { useBorderFx } from '@/hooks/useBorderFx';

type Props = HtmlProps<'input'> & {
  // Whether the field has a border that reflects the cursor. It has none of its own inside such a border, in the editor's toolbar, or in the 5e stat block, whose columns leave no room for one.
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
    reflectsLight && !props.disabled ? 'box' : null,
    ref ?? null,
  );

  return (
    <input
      ref={borderRef}
      className={cn('input', reflectsLight && 'input--framed', className)}
      title={valueTitle}
      {...typingAttributes}
      {...props}
    />
  );
};
