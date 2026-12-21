import { LIGHT_EPSILON } from '../useBorderFx.constants';
import {
  distanceToRoundedRect,
  type RoundedRect,
} from './distanceToRoundedRect';
import { lightAlongBorder } from './lightAlongBorder';
import { lightBrightness } from './lightBrightness';
import type { RingSample } from './sampleRing';

const ACTIVE_BRIGHTNESS = 0.6;

type Params = {
  samples: RingSample[];
  rect: RoundedRect;
  cursor: { x: number; y: number } | null;
  level: number;
  activeLevel: number;
  sources: { rect: RoundedRect; hoverLevel: number }[];
};

export const computeBorderLight = ({
  samples,
  rect,
  cursor,
  level,
  activeLevel,
  sources,
}: Params): number[] => {
  // Independent of the cursor: a focused field stays lit wherever the pointer is.
  const light = samples.map(() => ACTIVE_BRIGHTNESS * activeLevel);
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
      lightBrightness(nearest) * source.hoverLevel * ACTIVE_BRIGHTNESS;
    distances.forEach((distance, index) => {
      light[index] = Math.max(
        light[index],
        lightAlongBorder(distance, nearest, brightness),
      );
    });
  });

  return light;
};
