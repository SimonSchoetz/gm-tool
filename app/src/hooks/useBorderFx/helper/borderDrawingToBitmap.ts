import {
  GLOW_BLUR,
  IMAGE_OUTSET,
  INNER_LIGHT_RADIUS,
} from '../useBorderFx.constants';
import type { BorderDrawing } from './buildBorderDrawing';
import { encodeBmp } from './encodeBmp';

// The glow is blurred, so half the resolution looks the same and costs a fraction.
const GLOW_SCALE = 0.5;

const createContext = (
  { width, height }: BorderDrawing,
  scale: number,
): OffscreenCanvasRenderingContext2D | null => {
  const imageWidth = width + 2 * IMAGE_OUTSET;
  const imageHeight = height + 2 * IMAGE_OUTSET;
  const canvas = new OffscreenCanvas(
    Math.ceil(imageWidth * scale),
    Math.ceil(imageHeight * scale),
  );
  const context = canvas.getContext('2d', { willReadFrequently: true });
  if (!context) return null;
  context.scale(canvas.width / imageWidth, canvas.height / imageHeight);
  context.translate(IMAGE_OUTSET, IMAGE_OUTSET);
  context.lineJoin = 'round';
  return context;
};

const strokePaths = (
  context: OffscreenCanvasRenderingContext2D,
  strokes: BorderDrawing['line'],
) => {
  strokes.forEach(({ d, color, width, opacity }) => {
    context.globalAlpha = opacity;
    context.strokeStyle = color;
    context.lineWidth = width;
    context.stroke(new Path2D(d));
  });
  context.globalAlpha = 1;
};

const fillInnerLight = (
  context: OffscreenCanvasRenderingContext2D,
  innerLight: BorderDrawing['innerLight'],
) => {
  if (!innerLight) return;
  const { d, x, y, color, opacity } = innerLight;
  const gradient = context.createRadialGradient(
    x,
    y,
    0,
    x,
    y,
    INNER_LIGHT_RADIUS,
  );
  gradient.addColorStop(0, color);
  gradient.addColorStop(1, `alpha(from ${color} / 0)`);
  context.globalAlpha = opacity;
  context.fillStyle = gradient;
  context.fill(new Path2D(d));
  context.globalAlpha = 1;
};

const drawGlow = (
  context: OffscreenCanvasRenderingContext2D,
  drawing: BorderDrawing,
) => {
  if (drawing.glow.length === 0) return;
  const glow = createContext(drawing, GLOW_SCALE);
  if (!glow) return;
  strokePaths(glow, drawing.glow);

  const blurred = new OffscreenCanvas(glow.canvas.width, glow.canvas.height);
  const blurredContext = blurred.getContext('2d', { willReadFrequently: true });
  if (!blurredContext) return;
  blurredContext.filter = `blur(${String(GLOW_BLUR * GLOW_SCALE)}px)`;
  blurredContext.drawImage(glow.canvas, 0, 0);

  context.drawImage(
    blurred,
    -IMAGE_OUTSET,
    -IMAGE_OUTSET,
    drawing.width + 2 * IMAGE_OUTSET,
    drawing.height + 2 * IMAGE_OUTSET,
  );
};

export const borderDrawingToBitmap = (drawing: BorderDrawing): Blob | null => {
  const context = createContext(drawing, devicePixelRatio);
  if (!context) return null;
  fillInnerLight(context, drawing.innerLight);
  strokePaths(context, drawing.rest);
  drawGlow(context, drawing);
  strokePaths(context, drawing.line);
  const { width, height } = context.canvas;
  return encodeBmp(context.getImageData(0, 0, width, height));
};
