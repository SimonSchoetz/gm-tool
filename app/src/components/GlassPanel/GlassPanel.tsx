import LightSource from '../LightSource';
import {
  getGlowColorClass,
  useBorderFx,
  type GlowColor,
} from '@/hooks/useBorderFx';
import { HtmlProps } from '@/types/htmlProps.type';
import { cn } from '@/util/className';
import './GlassPanel.css';

type GlassPanelProps = {
  intensity?: React.ComponentProps<typeof LightSource>['intensity'];
  reflectsLight?: boolean;
  glowColor?: GlowColor;
} & HtmlProps<'div'>;

export const GlassPanel = ({
  className = '',
  children,
  intensity = 'dim',
  reflectsLight = false,
  glowColor = 'primary',
  ref,
  ...props
}: GlassPanelProps) => {
  const borderRef = useBorderFx<HTMLDivElement>(
    reflectsLight ? 'full' : null,
    ref ?? null,
  );

  return (
    <div
      ref={borderRef}
      className={cn(
        'glass-panel',
        'glass-fx',
        getGlowColorClass(glowColor),
        className,
      )}
      {...props}
    >
      <LightSource intensity={intensity} />
      {children}
    </div>
  );
};
