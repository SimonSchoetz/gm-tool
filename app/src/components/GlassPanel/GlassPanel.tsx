import LightSource from '../LightSource';
import { useBorderFx } from '@/hooks/useBorderFx';
import { HtmlProps } from '@/types/htmlProps.type';
import { cn } from '@/util/className';
import './GlassPanel.css';

type GlassPanelProps = {
  intensity?: React.ComponentProps<typeof LightSource>['intensity'];
  // Whether the panel's border reflects the cursor; the large panels holding a screen's content do not.
  reflectsLight?: boolean;
} & HtmlProps<'div'>;

export const GlassPanel = ({
  className = '',
  children,
  intensity = 'dim',
  reflectsLight = false,
  ref,
  ...props
}: GlassPanelProps) => {
  const borderRef = useBorderFx<HTMLDivElement>(
    reflectsLight ? 'box' : null,
    ref ?? null,
  );

  return (
    <div
      ref={borderRef}
      className={cn('glass-panel', 'glass-fx', className)}
      {...props}
    >
      <LightSource intensity={intensity} />
      {children}
    </div>
  );
};
