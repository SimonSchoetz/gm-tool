import './Input.css';
import { cn } from '@/util/className';
import { FCProps } from '@/types/fcProps.type';
import { HtmlProps } from '@/types/htmlProps.type';
import { useTypingAttributes } from '@/hooks/useTypingAttributes';
import {
  canFieldReflectLight,
  getGlowColorClass,
  useBorderFx,
  type GlowColor,
} from '@/hooks/useBorderFx';

type Props = HtmlProps<'input'> & {
  reflectsLight?: boolean;
  glowColor?: GlowColor;
};

export const Input: FCProps<Props> = ({
  className,
  reflectsLight = true,
  glowColor = 'primary',
  ref,
  ...props
}) => {
  const valueTitle = props.value?.toString();
  const typingAttributes = useTypingAttributes();
  const borderRef = useBorderFx<HTMLInputElement>(
    reflectsLight && canFieldReflectLight(props) ? 'bottom-until-active' : null,
    ref ?? null,
  );

  return (
    <input
      ref={borderRef}
      className={cn(
        'input',
        reflectsLight && 'input--framed',
        getGlowColorClass(glowColor),
        className,
      )}
      title={valueTitle}
      {...typingAttributes}
      {...props}
    />
  );
};
