import './Input.css';
import { cn } from '@/util/className';
import { FCProps } from '@/types/fcProps.type';
import { HtmlProps } from '@/types/htmlProps.type';
import { useTypingAttributes } from '@/hooks/useTypingAttributes';

export const Input: FCProps<HtmlProps<'input'>> = ({ className, ...props }) => {
  const valueTitle = props.value?.toString();
  const typingAttributes = useTypingAttributes();

  return (
    <input
      className={cn('input', className)}
      title={valueTitle}
      {...typingAttributes}
      {...props}
    />
  );
};
