import { borderDrawingToBitmap } from './borderDrawingToBitmap';
import { borderDrawingToSvg } from './borderDrawingToSvg';
import type { BorderDrawing } from './buildBorderDrawing';

// WebKit has no canvas `filter`.
const canBlurCanvas =
  typeof OffscreenCanvasRenderingContext2D !== 'undefined' &&
  'filter' in OffscreenCanvasRenderingContext2D.prototype;

// Chromium, which the Windows app runs in, builds a document for every SVG image and frees it late: an SVG per frame slows the app down within seconds there. CSS `paint()` is no way around it, since Chromium ignores it inside a link.
export const renderBorderImage = (drawing: BorderDrawing): Blob => {
  const bitmap = canBlurCanvas ? borderDrawingToBitmap(drawing) : null;
  return (
    bitmap ?? new Blob([borderDrawingToSvg(drawing)], { type: 'image/svg+xml' })
  );
};
