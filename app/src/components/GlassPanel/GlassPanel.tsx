import LightSource from '../LightSource';
import {
  getGlowColorClass,
  LIGHT_ABOVE_CHILDREN_CLASS,
  useBorderFx,
  type GlowColor,
} from '@/hooks/useBorderFx';
import { HtmlProps } from '@/types/htmlProps.type';
import { cn } from '@/util/className';
import './GlassPanel.css';

type GlassPanelProps = {
  intensity?: React.ComponentProps<typeof LightSource>['intensity'];
  reflectsLight?: boolean | 'above-children';
  glowColor?: GlowColor;
  buttonLook?: 'idle' | 'active' | 'disabled';
} & HtmlProps<'div'>;

export const GlassPanel = ({
  className = '',
  children,
  intensity = 'dim',
  reflectsLight = false,
  glowColor = 'primary',
  buttonLook,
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
        buttonLook && 'global-btn-styles',
        buttonLook !== 'idle' && buttonLook,
        reflectsLight === 'above-children' && LIGHT_ABOVE_CHILDREN_CLASS,
        className,
      )}
      {...props}
    >
      <LightSource intensity={intensity} />
      {children}
    </div>
  );
};
