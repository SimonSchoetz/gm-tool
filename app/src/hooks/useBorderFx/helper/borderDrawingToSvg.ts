import {
  GLOW_BLUR,
  IMAGE_OUTSET,
  INNER_LIGHT_RADIUS,
} from '../useBorderFx.constants';
import type { BorderDrawing } from './buildBorderDrawing';

const strokePaths = (strokes: BorderDrawing['line']) =>
  strokes
    .map(
      ({ d, color, width, opacity }) =>
        `<path d="${d}" stroke="${color}" stroke-width="${String(width)}"${opacity < 1 ? ` stroke-opacity="${opacity.toFixed(3)}"` : ''}/>`,
    )
    .join('');

const innerLightPath = (innerLight: BorderDrawing['innerLight']) => {
  if (!innerLight) return '';
  const { d, x, y, color, opacity } = innerLight;
  return `<radialGradient id="i" gradientUnits="userSpaceOnUse" cx="${x.toFixed(2)}" cy="${y.toFixed(2)}" r="${String(INNER_LIGHT_RADIUS)}"><stop offset="0" stop-color="${color}" stop-opacity="${opacity.toFixed(3)}"/><stop offset="1" stop-color="${color}" stop-opacity="0"/></radialGradient><path d="${d}" fill="url(#i)"/>`;
};

export const borderDrawingToSvg = ({
  width,
  height,
  innerLight,
  rest,
  glow,
  line,
}: BorderDrawing): string => {
  const imageWidth = String(width + 2 * IMAGE_OUTSET);
  const imageHeight = String(height + 2 * IMAGE_OUTSET);
  const outset = String(-IMAGE_OUTSET);

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${imageWidth}" height="${imageHeight}"><g transform="translate(${String(IMAGE_OUTSET)} ${String(IMAGE_OUTSET)})" fill="none" stroke-linejoin="round">${innerLightPath(innerLight)}${strokePaths(rest)}<filter id="g" filterUnits="userSpaceOnUse" x="${outset}" y="${outset}" width="${imageWidth}" height="${imageHeight}"><feGaussianBlur stdDeviation="${String(GLOW_BLUR)}"/></filter><g filter="url(#g)">${strokePaths(glow)}</g>${strokePaths(line)}</g></svg>`;
};
