import type { CSSProperties } from 'react';
import type { ImageFrame } from '@/data-access-layer';

export const buildFrameStyles = (
  frame: ImageFrame | null,
  fullImage: boolean,
): CSSProperties =>
  !fullImage && frame !== null
    ? ({
        '--rt-image-by-id-frame-x': `${frame.x}%`,
        '--rt-image-by-id-frame-y': `${frame.y}%`,
        '--rt-image-by-id-frame-zoom': frame.zoom,
      } as CSSProperties)
    : {};
