import { LIGHT_EPSILON } from '../useBorderFx.constants';
import {
  distanceToRoundedRect,
  type RoundedRect,
} from './distanceToRoundedRect';
import { lightAlongBorder } from './lightAlongBorder';
import { lightBrightness } from './lightBrightness';
import type { RingSample } from './sampleRing';

const HOVER_BRIGHTNESS = 0.6;

type Params = {
  samples: RingSample[];
  rect: RoundedRect;
  cursor: { x: number; y: number } | null;
  level: number;
  hoverLevel: number;
  sources: { rect: RoundedRect; hoverLevel: number }[];
};

export const computeBorderLight = ({
  samples,
  rect,
  cursor,
  level,
  hoverLevel,
  sources,
}: Params): number[] => {
  // Also without a cursor: a focused field stays lit after the pointer leaves the window.
  const light = samples.map(() => HOVER_BRIGHTNESS * hoverLevel * level);
  const points = samples.map((sample) => ({
    x: rect.left + sample.x,
    y: rect.top + sample.y,
  }));

  if (cursor && level > LIGHT_EPSILON) {
    const nearest = Math.abs(distanceToRoundedRect(cursor.x, cursor.y, rect));
    points.forEach((point, index) => {
      const distance = Math.hypot(point.x - cursor.x, point.y - cursor.y);
      light[index] = Math.min(
        1,
        Math.max(lightAlongBorder(distance, nearest, level), light[index]),
      );
    });
  }

  sources.forEach((source) => {
    const distances = points.map((point) =>
      Math.abs(distanceToRoundedRect(point.x, point.y, source.rect)),
    );
    const nearest = Math.min(...distances);
    const brightness =
      lightBrightness(nearest) * source.hoverLevel * HOVER_BRIGHTNESS;
    distances.forEach((distance, index) => {
      light[index] = Math.max(
        light[index],
        lightAlongBorder(distance, nearest, brightness),
      );
    });
  });

  return light;
};
